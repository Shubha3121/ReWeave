from abc import ABC, abstractmethod

class ClassificationStrategy(ABC):
    """
    Strategy Pattern Interface (Abstract Strategy):
    Defines common classification and recovery recommendation contract.
    """
    @abstractmethod
    def evaluate(self, textile_type: str, condition: str, quantity_kg: float) -> dict:
        pass


class ConditionBasedClassificationStrategy(ClassificationStrategy):
    """
    Primary rule-based strategy evaluating physical material integrity.
    Follows Section 5 rules strictly:
    - Good condition: Direct reuse or donation
    - Slightly damaged: Repair and reuse
    - Heavily damaged: Upcycling or recycling, depending on material
    - Fabric scraps: Upcycling or recycling
    - Unusable: Recycling if technically feasible, otherwise responsible disposal
    """
    def evaluate(self, textile_type: str, condition: str, quantity_kg: float) -> dict:
        condition_norm = condition.strip() if condition else "Good condition"

        if condition_norm == "Good condition":
            return {
                "recommendedMethod": "Donation",
                "alternativeMethods": ["Direct reuse"],
                "explanation": (
                    f"Textile batch is in good wearable condition. Highest environmental "
                    f"value is achieved by direct donation to community partners or immediate reuse, "
                    f"displacing virgin textile production (SDG 12.5)."
                ),
                "isRecyclable": True,
                "strategyUsed": "ConditionBasedClassificationStrategy"
            }
        elif condition_norm == "Slightly damaged":
            return {
                "recommendedMethod": "Repair",
                "alternativeMethods": ["Upcycling", "Direct reuse"],
                "explanation": (
                    f"Material displays minor repairable defects (such as loose seams, missing buttons, or small tears). "
                    f"Routing to repair units restores full functional utility with minimal energy input."
                ),
                "isRecyclable": True,
                "strategyUsed": "ConditionBasedClassificationStrategy"
            }
        elif condition_norm == "Heavily damaged":
            # Material determines whether upcycling or recycling is best
            if textile_type in ["Denim", "Cotton", "Linen"]:
                return {
                    "recommendedMethod": "Upcycling",
                    "alternativeMethods": ["Recycling"],
                    "explanation": (
                        f"Heavily damaged {textile_type} possesses durable structural fibers suitable for "
                        f"transformation into accessories, tote bags, or insulation through creative upcycling."
                    ),
                    "isRecyclable": True,
                    "strategyUsed": "ConditionBasedClassificationStrategy"
                }
            else:
                return {
                    "recommendedMethod": "Recycling",
                    "alternativeMethods": ["Upcycling", "Disposal"],
                    "explanation": (
                        f"Heavily damaged {textile_type} is best routed to industrial fiber shredding and "
                        f"mechanical or chemical fiber reclamation."
                    ),
                    "isRecyclable": True,
                    "strategyUsed": "ConditionBasedClassificationStrategy"
                }
        elif condition_norm == "Fabric scraps":
            return {
                "recommendedMethod": "Upcycling",
                "alternativeMethods": ["Recycling"],
                "explanation": (
                    f"Fabric scraps and tailoring offcuts provide ideal raw stock for quilting, patchwork, "
                    f"acoustic panel stuffing, or secondary textile compounding."
                ),
                "isRecyclable": True,
                "strategyUsed": "ConditionBasedClassificationStrategy"
            }
        elif condition_norm == "Unusable":
            if textile_type in ["Polyester", "Cotton", "Denim", "Wool"]:
                return {
                    "recommendedMethod": "Recycling",
                    "alternativeMethods": ["Disposal"],
                    "explanation": (
                        f"Material is physically degraded for direct wear, but fibers can be reclaimed "
                        f"via mechanical granulating or non-woven industrial fiber production."
                    ),
                    "isRecyclable": True,
                    "strategyUsed": "ConditionBasedClassificationStrategy"
                }
            else:
                return {
                    "recommendedMethod": "Disposal",
                    "alternativeMethods": ["Recycling"],
                    "explanation": (
                        f"Material is contaminated or composite {textile_type} lacking cost-effective recycling pathways. "
                        f"Responsible controlled disposal with energy recovery is recommended to prevent landfill leakage."
                    ),
                    "isRecyclable": False,
                    "strategyUsed": "ConditionBasedClassificationStrategy"
                }
        else:
            return {
                "recommendedMethod": "Recycling",
                "alternativeMethods": ["Disposal"],
                "explanation": "Standard recovery pipeline based on secondary assessment.",
                "isRecyclable": True,
                "strategyUsed": "ConditionBasedClassificationStrategy"
            }


class MaterialSpecificClassificationStrategy(ClassificationStrategy):
    """
    Secondary strategy incorporating fiber composition nuances and recyclability thresholds.
    """
    def evaluate(self, textile_type: str, condition: str, quantity_kg: float) -> dict:
        t_type = textile_type.strip() if textile_type else "Other"
        cond = condition.strip() if condition else "Good condition"

        if t_type == "Denim" and cond in ["Slightly damaged", "Heavily damaged"]:
            return {
                "recommendedMethod": "Upcycling",
                "alternativeMethods": ["Repair", "Recycling"],
                "explanation": (
                    "Denim twill possesses high tensile durability and resale appeal; upcycling into rugged "
                    "lifestyle goods provides optimal circular economy value."
                ),
                "isRecyclable": True,
                "strategyUsed": "MaterialSpecificClassificationStrategy"
            }
        elif t_type == "Silk" and cond == "Slightly damaged":
            return {
                "recommendedMethod": "Repair",
                "alternativeMethods": ["Upcycling"],
                "explanation": (
                    "High-grade protein fiber silk warrants delicate artisanal restoration and luxury repurposing."
                ),
                "isRecyclable": False,
                "strategyUsed": "MaterialSpecificClassificationStrategy"
            }
        # Fallback to standard condition-based evaluation
        fallback = ConditionBasedClassificationStrategy()
        res = fallback.evaluate(textile_type, condition, quantity_kg)
        res["strategyUsed"] = "MaterialSpecificClassificationStrategy (Hybrid)"
        return res


class ClassificationContext:
    """
    Strategy Context: Allows dynamic switching between classification strategies.
    Demonstrates the Strategy Pattern in business logic execution.
    """
    def __init__(self, strategy: ClassificationStrategy = None):
        self._strategy = strategy or ConditionBasedClassificationStrategy()

    @property
    def strategy(self) -> ClassificationStrategy:
        return self._strategy

    @strategy.setter
    def strategy(self, strategy: ClassificationStrategy):
        self._strategy = strategy

    def execute_classification(self, textile_type: str, condition: str, quantity_kg: float) -> dict:
        return self._strategy.evaluate(textile_type, condition, quantity_kg)
