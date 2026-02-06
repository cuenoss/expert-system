from fastapi import FastAPI
from pydantic import BaseModel
from pathlib import Path
from typing import Optional, List
import json
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Chemical Expert System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def load_kb():
    """Load reactions.json knowledge base."""
    base_path = Path(__file__).parent
    json_path = base_path / "reactions.json"
    with open(json_path, encoding="utf-8") as f:
        return json.load(f)


def build_component_map():
    """Map chemical name to category."""
    kb = load_kb()
    mapping = {}
    for category, chemicals in kb.get("facts", {}).items():
        for chemical in chemicals:
            mapping[chemical.lower()] = category.lower()
    return mapping


def match_tokens(tokens, conditions, derived):
    """Check if all tokens match against current facts."""
    for token in tokens:
        token_str = str(token).strip().lower()
        
        # Handle key:value tokens ("heat:true", "result:neutralization")
        if ":" in token_str:
            key, value = token_str.split(":", 1)
            key = key.strip()
            value = value.strip()
            
            if value == "none":
                continue
            
            # Check result/danger from derived facts
            if key in ("result", "danger"):
                if (derived.get(key) or "").lower() != value:
                    return False
            else:
                # Check against conditions
                if (conditions.get(key) or "").lower() != value:
                    return False
        else:
            # Check for category ("acid", "base")
            if (conditions.get(token_str) or "").lower() != "true":
                return False
    
    return True


def forward_chain(conditions):
    kb = load_kb()
    rules = kb.get("rules", [])
    
    derived = {"result": None, "danger": None}
    precautions = []
    recommendations = []
    steps = []
    
    steps.append({
        "step": 0,
        "facts": [f"{k}: {v}" for k, v in conditions.items()],
        "new_facts": [],
        "description": "Initial knowledge base"
    })

   #result
    for rule in rules:
        if "result" in rule.get("then", {}) and match_tokens(rule.get("if", []), conditions, derived):
            derived["result"] = rule["then"]["result"]
            print(f"DEBUG: Matched result rule {rule['id']}: {derived['result']}")
            
            current_facts = [f"{k}: {v}" for k, v in conditions.items()]
            current_facts.append(f"result: {derived['result']}")
            
            steps.append({
                "step": 1,
                "facts": current_facts,
                "new_facts": [f"result: {derived['result']}"],
                "rule_id": rule["id"]
            })
            break
    
    if not derived["result"]:
        return None
    
   #danger
    for rule in rules:
        if "danger" in rule.get("then", {}) and match_tokens(rule.get("if", []), conditions, derived):
            derived["danger"] = rule["then"]["danger"]
            precautions = rule["then"].get("precautions", [])
            print(f"DEBUG: Matched danger rule {rule['id']}: {derived['danger']}")
            
            current_facts = [f"{k}: {v}" for k, v in conditions.items()]
            current_facts.append(f"result: {derived['result']}")
            current_facts.append(f"danger: {derived['danger']}")
            
            steps.append({
                "step": 2,
                "facts": current_facts,
                "new_facts": [f"danger: {derived['danger']}"],
                "rule_id": rule["id"]
            })
            break
    
    # recommendations
    if derived["danger"]:
        recs = []
        for rule in rules:
            if "recommendation" in rule.get("then", {}) and match_tokens(rule.get("if", []), conditions, derived):
                rec = rule["then"]["recommendation"]
                recommendations.append(rec)
                recs.append(rec)
                print(f"DEBUG: Matched recommendation {rule['id']}")
        
        if recs:
            current_facts = [f"{k}: {v}" for k, v in conditions.items()]
            current_facts.append(f"result: {derived['result']}")
            current_facts.append(f"danger: {derived['danger']}")
            current_facts.extend([f"recommendation: {r}" for r in recs])
            
            steps.append({
                "step": 3,
                "facts": current_facts,
                "new_facts": [f"recommendation: {r}" for r in recs],
                "description": "Recommendations matched"
            })
    
    return {
        "result": derived["result"],
        "danger": derived["danger"],
        "precautions": precautions,
        "recommendations": recommendations,
        "inference_steps": steps
    }


def backward_chain(goal):
    kb = load_kb()
    rules = kb.get("rules", [])
    facts = kb.get("facts", {})
    
    steps = []
    visited = set()
    
    def trace(current_goal, depth=0):
        if current_goal in visited or depth > 5:
            return
        visited.add(current_goal)
        
        for rule in rules:
            rule_then = rule.get("then", {})
            if rule_then.get("result") == current_goal or rule_then.get("danger") == current_goal:
                steps.append({
                    "depth": depth,
                    "goal": current_goal,
                    "rule_id": rule["id"],
                    "requires": rule.get("if", []),
                    "produces": rule_then.get("result") or rule_then.get("danger")
                })
                
               
                for token in rule.get("if", []):
                    if ":" in token:
                        key, val = token.split(":", 1)
                        if key.strip().lower() in ("result", "danger"):
                            trace(val.strip().lower(), depth + 1)
    
    trace(goal.lower())
    
    return {
        "goal": goal,
        "backward_steps": steps,
        "facts_categories": list(facts.keys())
    }


class ReactionRequest(BaseModel):
    components: Optional[List[str]] = []
    conditions: Optional[dict] = None


class BackwardRequest(BaseModel):
    goal: str


@app.post("/analyze")
def analyze(data: ReactionRequest):
    component_map = build_component_map()
    conditions = {}
    
    # Map components to categories
    for comp in (data.components or []):
        if comp:
            cat = component_map.get(comp.strip().lower())
            if cat:
                conditions[cat] = "true"
    
    # Set condition defaults
    for key in ["heat", "humidity", "pressure", "state", "duration", "container"]:
        if key not in conditions:
            conditions[key] = "none"
    
    # Override with user conditions
    if data.conditions:
        for k, v in data.conditions.items():
            key_l = k.lower()
            if key_l == "physicalstate":
                key_l = "state"
            conditions[key_l] = (v or "").strip().lower() or "none"
    
    result = forward_chain(conditions)
    
    if result:
        return {
            "status": "reaction_found",
            **result
        }
    
    return {
        "status": "no_reaction",
        "message": "No known reaction for this combination"
    }


@app.post("/analyze-backward")
def analyze_backward(data: BackwardRequest):
    result = backward_chain(data.goal)
    
    if result["backward_steps"]:
        return {
            "status": "goal_found",
            **result
        }
    
    return {
        "status": "no_goal_path",
        "message": f"No rules found leading to goal: {data.goal}"
    }


