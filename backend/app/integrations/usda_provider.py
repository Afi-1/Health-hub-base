import httpx

from app.core.config import settings
from app.integrations.nutrition_provider import (
    NutritionDetails,
    NutritionMicronutrient,
    NutritionProvider,
    NutritionSearchResult,
    NutritionServingSize,
    ProviderError,
    ProviderNotFoundError,
    ProviderRateLimitError,
    ProviderTimeoutError,
)

USDA_BASE_URL = "https://api.nal.usda.gov/fdc/v1"

_MACRO_NUTRIENT_NAMES = {
    "calories_kcal": "Energy",
    "protein_g": "Protein",
    "carbs_g": "Carbohydrate, by difference",
    "fat_g": "Total lipid (fat)",
    "fiber_g": "Fiber, total dietary",
    "sugar_g": "Sugars, total including NLEA",
    "sodium_mg": "Sodium, Na",
}


class USDAProvider(NutritionProvider):
    source_name = "usda"

    def __init__(self, api_key: str | None = None, timeout: float = 10.0):
        self.api_key = api_key if api_key is not None else settings.usda_api_key
        self.timeout = timeout

    def search(self, query: str, limit: int = 25) -> list[NutritionSearchResult]:
        data = self._get(f"{USDA_BASE_URL}/foods/search", {"query": query, "pageSize": limit})
        return [
            NutritionSearchResult(external_id=str(item["fdcId"]), name=item.get("description", ""))
            for item in data.get("foods", [])
        ]

    def get_details(self, external_id: str) -> NutritionDetails:
        data = self._get(f"{USDA_BASE_URL}/food/{external_id}", {})
        return self._parse_details(external_id, data)

    def _get(self, url: str, params: dict) -> dict:
        params = {**params, "api_key": self.api_key}
        try:
            response = httpx.get(url, params=params, timeout=self.timeout)
        except httpx.TimeoutException as exc:
            raise ProviderTimeoutError(f"USDA request to {url} timed out") from exc
        except httpx.RequestError as exc:
            raise ProviderError(f"USDA request to {url} failed: {exc}") from exc

        if response.status_code == 429:
            raise ProviderRateLimitError("USDA API rate limit exceeded")
        if response.status_code == 404:
            raise ProviderNotFoundError(f"USDA resource not found: {url}")
        if response.status_code >= 400:
            raise ProviderError(f"USDA request to {url} failed with status {response.status_code}")

        return response.json()

    def _parse_details(self, external_id: str, data: dict) -> NutritionDetails:
        nutrients_by_name: dict[str, tuple[float, str]] = {}
        for entry in data.get("foodNutrients", []):
            nutrient = entry.get("nutrient", {})
            name = nutrient.get("name", "")
            amount = entry.get("amount")
            if amount is None or not name:
                continue
            unit = nutrient.get("unitName", "")
            # USDA often lists Energy twice (kcal and kJ) under the same name. Keep kcal;
            # Foundation foods may only report "Energy (Atwater General Factors)".
            if name.startswith("Energy"):
                if unit.lower() != "kcal":
                    continue
                name = "Energy"
            nutrients_by_name[name] = (amount, unit)

        def macro(field_name: str) -> float:
            nutrient_name = _MACRO_NUTRIENT_NAMES[field_name]
            return nutrients_by_name.get(nutrient_name, (0.0, ""))[0]

        def optional_macro(field_name: str) -> float | None:
            nutrient_name = _MACRO_NUTRIENT_NAMES[field_name]
            entry = nutrients_by_name.get(nutrient_name)
            return entry[0] if entry else None

        known_names = set(_MACRO_NUTRIENT_NAMES.values())
        micronutrients = [
            NutritionMicronutrient(name=name, amount=amount, unit=unit)
            for name, (amount, unit) in nutrients_by_name.items()
            if name not in known_names
        ]

        serving_sizes = []
        for portion in data.get("foodPortions", []):
            grams = portion.get("gramWeight")
            if not grams:
                continue
            label = portion.get("portionDescription") or portion.get("modifier") or f"{portion.get('amount', 1)} serving"
            serving_sizes.append(NutritionServingSize(label=label, grams=float(grams)))

        if not serving_sizes and data.get("servingSize") and data.get("servingSizeUnit"):
            serving_sizes.append(
                NutritionServingSize(
                    label=f"1 serving ({data['servingSize']}{data['servingSizeUnit']})",
                    grams=float(data["servingSize"]),
                )
            )

        return NutritionDetails(
            external_id=external_id,
            name=data.get("description", ""),
            calories_kcal=macro("calories_kcal"),
            protein_g=macro("protein_g"),
            carbs_g=macro("carbs_g"),
            fat_g=macro("fat_g"),
            fiber_g=optional_macro("fiber_g"),
            sugar_g=optional_macro("sugar_g"),
            sodium_mg=optional_macro("sodium_mg"),
            micronutrients=micronutrients,
            serving_sizes=serving_sizes,
        )
