from abc import ABC, abstractmethod
from dataclasses import dataclass, field


class ProviderError(Exception):
    pass


class ProviderTimeoutError(ProviderError):
    pass


class ProviderRateLimitError(ProviderError):
    pass


class ProviderNotFoundError(ProviderError):
    pass


@dataclass
class NutritionSearchResult:
    external_id: str
    name: str


@dataclass
class NutritionMicronutrient:
    name: str
    amount: float
    unit: str


@dataclass
class NutritionServingSize:
    label: str
    grams: float


@dataclass
class NutritionDetails:
    external_id: str
    name: str
    calories_kcal: float
    protein_g: float
    carbs_g: float
    fat_g: float
    fiber_g: float | None = None
    sugar_g: float | None = None
    sodium_mg: float | None = None
    micronutrients: list[NutritionMicronutrient] = field(default_factory=list)
    serving_sizes: list[NutritionServingSize] = field(default_factory=list)


class NutritionProvider(ABC):
    source_name: str

    @abstractmethod
    def search(self, query: str, limit: int = 25) -> list[NutritionSearchResult]:
        ...

    @abstractmethod
    def get_details(self, external_id: str) -> NutritionDetails:
        ...
