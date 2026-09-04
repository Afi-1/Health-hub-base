EMPTY_NUTRITION = {
    "calories_kcal": 0.0,
    "protein_g": 0.0,
    "carbs_g": 0.0,
    "fat_g": 0.0,
    "fiber_g": 0.0,
    "sugar_g": 0.0,
    "sodium_mg": 0.0,
}


def scale_nutrition_facts(facts, grams, quantity) -> dict:
    if not facts:
        return dict(EMPTY_NUTRITION)

    factor = float(grams) * float(quantity) / 100

    def scale(value):
        return round(float(value) * factor, 2) if value is not None else 0.0

    return {
        "calories_kcal": scale(facts.calories_kcal),
        "protein_g": scale(facts.protein_g),
        "carbs_g": scale(facts.carbs_g),
        "fat_g": scale(facts.fat_g),
        "fiber_g": scale(facts.fiber_g),
        "sugar_g": scale(facts.sugar_g),
        "sodium_mg": scale(facts.sodium_mg),
    }


def sum_nutrition(items) -> dict:
    totals = dict(EMPTY_NUTRITION)
    for item in items:
        for key, value in item.nutrition.items():
            totals[key] += value
    return {key: round(value, 2) for key, value in totals.items()}
