import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Beaker, AlertTriangle, Leaf, Info } from "lucide-react";
import { motion } from "framer-motion";

export default function ChemicalExpertSystemUI() {
  const [componentInputs, setComponentInputs] = useState({
    component1: "",
    component2: ""
  });

  const [conditions, setConditions] = useState({
    Heat: "",
    Humidity: "",
    Pressure: "",
    State: "",
    Duration: "",
    Container: ""
  });

  const [backwardGoal, setBackwardGoal] = useState("");

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [showChainingTable, setShowChainingTable] = useState(false);
  const [chainingMode, setChainingMode] = useState("forward");


  useEffect(() => {
    setResult(null);
    setError("");
  }, [chainingMode]);

  const handleComponentInputChange = (key, value) => {
    setComponentInputs(prev => ({ ...prev, [key]: value }));
  };

  const handleConditionChange = (condition, value) => {
    setConditions(prev => ({ ...prev, [condition]: value }));
  };

  async function analyzeMixture() {
    setError("");
    setResult(null);

    const comp1 = componentInputs.component1.trim();
    const comp2 = componentInputs.component2.trim();

    if (!comp1 && !comp2) {
      setError("Please enter at least one component.");
      return;
    }

    const payload = {
      components: [comp1, comp2].filter(Boolean),
      conditions: {
        Heat: conditions.Heat || "",
        Humidity: conditions.Humidity || "",
        Pressure: conditions.Pressure || "",
        State: conditions.State || "",
        Duration: conditions.Duration || "",
        Container: conditions.Container || ""
      }
    };

    try {
      setLoading(true);
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error(`Network error ${res.status}`);
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function analyzeBackward() {
    setError("");
    setResult(null);

    if (!backwardGoal.trim()) {
      setError("Please select a goal to analyze.");
      return;
    }

    const payload = {
      goal: backwardGoal.trim()
    };

    try {
      setLoading(true);
      const res = await fetch("/api/analyze-backward", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error(`Network error ${res.status}`);
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen p-8 bg-gradient-to-br from-cyan-50 via-emerald-50 to-teal-100 relative overflow-hidden">

      {/* Header */}
      <div className="max-w-6xl mx-auto mb-14 relative z-10">
        <h1 className="text-5xl font-extrabold flex items-center gap-4 text-emerald-900">
          <Beaker className="w-12 h-12 text-emerald-600" />
          Chemical Expert System
        </h1>
        <p className="mt-3 text-lg text-emerald-700 max-w-2xl">
          Rule-based chemical compatibility and safety analysis
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto relative z-10">

        {/* Inputs */}
        <div className="lg:col-span-1 space-y-6">
          {/* Chaining Mode Tabs */}
          <div className="flex gap-2 bg-white rounded-xl shadow-md p-1">
            <button
              onClick={() => setChainingMode("forward")}
              className={`flex-1 py-2 px-3 rounded-lg font-semibold transition ${
                chainingMode === "forward"
                  ? "text-white"
                  : "text-slate-600 hover:text-slate-800"
              }`}
              style={{
                backgroundColor: chainingMode === "forward" ? "#009966" : "transparent"
              }}
            >
              Forward
            </button>
            <button
              onClick={() => setChainingMode("backward")}
              className={`flex-1 py-2 px-3 rounded-lg font-semibold transition ${
                chainingMode === "backward"
                  ? "text-white"
                  : "text-slate-600 hover:text-slate-800"
              }`}
              style={{
                backgroundColor: chainingMode === "backward" ? "#009966" : "transparent"
              }}
            >
              Backward
            </button>
          </div>

          {/* Forward Chaining Inputs */}
          {chainingMode === "forward" && (
            <>
              <Card className="rounded-2xl bg-white shadow-md border border-emerald-100">
                <CardContent className="p-6 space-y-4">
                  <h2 className="text-xl font-bold">🧪 Chemical Components</h2>
                  <Input
                    placeholder="Component 1 (e.g., HCl)"
                    value={componentInputs.component1}
                    onChange={e => handleComponentInputChange("component1", e.target.value)}
                  />
                  <Input
                    placeholder="Component 2 (optional)"
                    value={componentInputs.component2}
                    onChange={e => handleComponentInputChange("component2", e.target.value)}
                  />
                </CardContent>
              </Card>

              <Card className="rounded-2xl bg-white shadow-md border border-emerald-100">
                <CardContent className="p-6 space-y-3">
                  <h2 className="text-xl font-bold">⚙️ Conditions</h2>

                  {Object.keys(conditions).map(key => {
                    const options = {
                      Heat: ["true", "false", "none"],
                      Humidity: ["low", "normal", "high", "none"],
                      Pressure: ["normal", "high", "none"],
                      State: ["liquid", "solid", "none"],
                      Duration: ["short", "long", "none"],
                      Container: ["sealed", "open", "none"]
                    }[key] || ["none"];

                    return (
                      <select
                        key={key}
                        value={conditions[key]}
                        onChange={e => handleConditionChange(key, e.target.value)}
                        className="w-full px-3 py-2 border rounded"
                      >
                        <option value="">{key}</option>
                        {options.map(option => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    );
                  })}
                </CardContent>
              </Card>

              <Button
                onClick={analyzeMixture}
                disabled={loading}
                className="w-full py-4 rounded-full text-lg font-bold text-white"
                style={{backgroundColor: '#009966'}}
              >
                {loading ? "Analyzing…" : "Analyze Reaction"}
              </Button>
            </>
          )}

          {/* Backward Chaining Inputs */}
          {chainingMode === "backward" && (
            <>
              <Card className="rounded-2xl bg-white shadow-md border border-emerald-100">
                <CardContent className="p-6 space-y-4">
                  <h2 className="text-xl font-bold">🎯 Goal Selection</h2>
                  <p className="text-sm text-slate-600">Select what you want to achieve:</p>
                  <select
                    value={backwardGoal}
                    onChange={e => setBackwardGoal(e.target.value)}
                    className="w-full px-3 py-2 border rounded"
                  >
                    <option value="">-- Select a Goal --</option>
                    <option value="neutralization">Neutralization</option>
                    <option value="chlorine_gas">Chlorine Gas</option>
                    <option value="toxic_gases">Toxic Gases</option>
                    <option value="co2_gas">CO2 Gas</option>
                    <option value="vaporization">Vaporization</option>
                    <option value="hydrogen_gas">Hydrogen Gas</option>
                    <option value="oxygen">Oxygen</option>
                    <option value="heat_release">Heat Release (Danger)</option>
                    <option value="deadly_if_inhaled">Deadly if Inhaled (Danger)</option>
                    <option value="lung_damage">Lung Damage (Danger)</option>
                    <option value="pressure_buildup">Pressure Buildup (Danger)</option>
                    <option value="fire_explosion">Fire/Explosion (Danger)</option>
                    <option value="highly_flammable">Highly Flammable (Danger)</option>
                    <option value="fire_risk">Fire Risk (Danger)</option>
                  </select>
                </CardContent>
              </Card>

              <Button
                onClick={analyzeBackward}
                disabled={loading}
                className="w-full py-4 rounded-full text-lg font-bold text-white"
                style={{backgroundColor: '#009966'}}
              >
                {loading ? "Analyzing…" : "Analyze Goal"}
              </Button>
            </>
          )}
        </div>

        {/* Results */}
        <div className="lg:col-span-2">
          <Card className="rounded-2xl bg-white shadow-lg h-full">
            <CardContent className="p-6 space-y-5">
              <h2 className="text-2xl font-bold">Expert Analysis</h2>

              {error && (
                <div className="flex gap-3 bg-red-50 border-l-4 border-red-500 p-4 rounded">
                  <AlertTriangle className="text-red-600" />
                  <p className="text-red-700">{error}</p>
                </div>
              )}

              {result?.status === "reaction_found" && (
                <>
                  <div className="flex items-start gap-3 bg-red-50 border border-red-200 p-4 rounded-lg">
                    <AlertTriangle className="text-red-500 mt-0.5" />
                    <div>
                      <p className="font-semibold text-red-700">Potential Risk Detected</p>
                      <p className="text-sm text-red-600">
                        {result.danger}
                        {result.result ? ` — ${result.result}` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 p-4 rounded-lg">
                    <Leaf className="text-emerald-600 mt-0.5" />
                    <div>
                      <p className="font-semibold text-emerald-800">Safety Precautions</p>
                      <ul className="list-disc ml-5 text-sm text-emerald-700">
                        {result.precautions?.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {Array.isArray(result.recommendations) && result.recommendations.length > 0 && (
                    <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 p-4 rounded-lg">
                      <Leaf className="text-blue-600 mt-0.5" />
                      <div>
                        <p className="font-semibold text-blue-700">Expert Recommendation</p>
                        <ul className="list-disc ml-5 text-sm text-blue-700">
                          {result.recommendations.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {result.activates && (
                    <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                      <p className="font-semibold text-blue-700">
                        Activates Rule: {result.activates}
                      </p>
                    </div>
                  )}

                  <a 
                    href={`https://www.google.com/search?q=${result.result?.replace(/_/g, ' ')+' reaction'}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-block mt-4 px-4 py-2 rounded-lg font-semibold text-white hover:opacity-90"
                    style={{backgroundColor: '#000000'}}
                  >
                    Read More
                  </a>
                </>
              )}

              {result?.status === "no_reaction" && (
                <div className="bg-slate-50 border-l-4 border-slate-300 p-4 rounded">
                  <p className="font-semibold">No known reaction</p>
                  <p className="text-sm text-slate-600">{result.message}</p>
                </div>
              )}

              {result?.status === "goal_found" && (
                <>
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                    <p className="font-semibold text-blue-800 mb-3">Goal: <span className="capitalize">{result.goal.replace(/_/g, " ")}</span></p>
                    <p className="text-sm text-blue-700 mb-4">
                      Backward chaining shows what conditions and chemical combinations can lead to this goal:
                    </p>
                    
                    {result.backward_steps && result.backward_steps.length > 0 ? (
                      <div className="space-y-3">
                        {result.backward_steps.map((step, i) => (
                          <div key={i} className="bg-white p-3 rounded border border-blue-100">
                            <div className="font-mono text-sm text-slate-700 mb-2">
                              Rule: {step.rule_id}
                            </div>
                            <div className="text-sm text-slate-600 mb-2">
                              <span className="font-semibold">Requires:</span> {step.requires.join(" + ")}
                            </div>
                            <div className="text-sm text-blue-700">
                              <span className="font-semibold">Produces:</span> {step.produces}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-600">No backward chain found.</p>
                    )}

                    <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded">
                      <p className="text-sm text-emerald-800">
                        <span className="font-semibold">Available chemical categories:</span> {result.facts_categories.join(", ")}
                      </p>
                    </div>

                    <a 
                      href={`https://www.google.com/search?q=${result.goal?.replace(/_/g, ' ')+' reaction'}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-block mt-4 px-4 py-2 rounded-lg font-semibold text-white hover:opacity-90"
                      style={{backgroundColor: '#000000'}}
                    >
                      Read More
                    </a>
                  </div>
                </>
              )}

              {result?.status === "no_goal_path" && (
                <div className="bg-slate-50 border-l-4 border-slate-300 p-4 rounded">
                  <p className="font-semibold">No goal path found</p>
                  <p className="text-sm text-slate-600">{result.message}</p>
                </div>
              )}

              {!result && !error && (
                <p className="text-slate-600 text-sm">
                  Select components and conditions, then click Analyze Reaction.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Forward Chaining Table Modal */}
      {showChainingTable && result?.inference_steps && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="rounded-2xl bg-white shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <CardContent className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold" style={{color: '#009966'}}>Forward Chaining Trace</h2>
                <button
                  onClick={() => setShowChainingTable(false)}
                  className="text-2xl font-bold text-slate-600 hover:text-slate-800"
                >
                  ✕
                </button>
              </div>

              <p className="text-sm text-slate-600 mb-4">
                This table shows the step-by-step reasoning process of the expert system:
              </p>
              
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr style={{backgroundColor: '#009966'}}>
                      <th className="border border-slate-300 px-4 py-2 text-left text-white font-semibold">Step</th>
                      <th className="border border-slate-300 px-4 py-2 text-left text-white font-semibold">Facts</th>
                      <th className="border border-slate-300 px-4 py-2 text-left text-white font-semibold">Rule/Description</th>
                      <th className="border border-slate-300 px-4 py-2 text-left text-white font-semibold">New Facts</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.inference_steps.map((step, idx) => (
                      <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                        <td className="border border-slate-300 px-4 py-3 font-semibold text-center" style={{color: '#009966'}}>
                          {step.step}
                        </td>
                        <td className="border border-slate-300 px-4 py-3 text-slate-600">
                          <div className="space-y-1">
                            {step.facts?.map((fact, i) => (
                              <div key={i} className="text-sm font-mono bg-slate-100 px-2 py-1 rounded">{fact}</div>
                            ))}
                          </div>
                        </td>
                        <td className="border border-slate-300 px-4 py-3 text-slate-600">
                          {step.rule_id ? (
                            <>
                              <div className="font-mono text-sm text-slate-700 mb-2">
                                Rule: {step.rule_id}
                              </div>
                              <div className="text-sm">
                                If: {step.conditions?.join(" + ")}
                              </div>
                            </>
                          ) : (
                            <span className="text-sm">{step.description}</span>
                          )}
                        </td>
                        <td className="border border-slate-300 px-4 py-3">
                          <div className="space-y-1">
                            {step.new_facts?.map((fact, i) => (
                              <span key={i} className="inline-block px-3 py-1 rounded-full mb-1" style={{backgroundColor: '#009966', color: 'white', fontSize: '0.875rem'}}>
                                {fact}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div className="mt-6 p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <p className="text-sm text-slate-700">
                  <span className="font-semibold">How it works:</span> The expert system uses forward chaining to derive conclusions. 
                  It starts with your input facts, then applies matching rules step-by-step to infer the result, danger, and recommendations.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Backward Chaining Table Modal */}
      {showChainingTable && result?.backward_steps && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="rounded-2xl bg-white shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <CardContent className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold" style={{color: '#009966'}}>Backward Chaining Tree</h2>
                <button
                  onClick={() => setShowChainingTable(false)}
                  className="text-2xl font-bold text-slate-600 hover:text-slate-800"
                >
                  ✕
                </button>
              </div>
              
              <div className="font-mono text-sm whitespace-pre-wrap bg-slate-900 text-slate-100 p-6 rounded-lg overflow-x-auto">
                {result.backward_steps && result.backward_steps.length > 0 ? (
                  (() => {
                    const depthGroups = {};
                    result.backward_steps.forEach(step => {
                      if (!depthGroups[step.depth]) {
                        depthGroups[step.depth] = [];
                      }
                      depthGroups[step.depth].push(step);
                    });

                    let output = `        ${result.goal.toUpperCase()}\n`;
                    output += `          |\n`;

                    const depths = Object.keys(depthGroups)
                      .sort((a, b) => parseInt(a) - parseInt(b));

                    depths.forEach((depth, depthIdx) => {
                      const steps = depthGroups[depth];
                      const isLastDepth = depthIdx === depths.length - 1;

                      steps.forEach((step, stepIdx) => {
                        const isLastStep = stepIdx === steps.length - 1;

                        // Branch connector
                        if (stepIdx === 0) {
                          if (steps.length === 1) {
                            output += `         [${step.rule_id}]\n`;
                          } else {
                            output += `         ┌─[${step.rule_id}]\n`;
                          }
                        } else if (isLastStep) {
                          output += `         └─[${step.rule_id}]\n`;
                        } else {
                          output += `         ├─[${step.rule_id}]\n`;
                        }

                        // Requirements
                        step.requires.forEach((req, reqIdx) => {
                          const reqPrefix = isLastStep ? "    " : "    │";
                          const reqConnector = reqIdx === step.requires.length - 1 ? "└─ " : "├─ ";
                          output += `         ${reqPrefix}${reqConnector}${req}\n`;
                        });

                        // Divider between depths
                        if (!isLastDepth && isLastStep) {
                          output += `          |\n`;
                        }
                      });
                    });

                    return output;
                  })()
                ) : (
                  "No backward chain found."
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Floating Action Button for Chaining Table */}
      {(result?.inference_steps?.length > 0 || result?.backward_steps?.length > 0) && (
        <button
          onClick={() => setShowChainingTable(true)}
          className="fixed bottom-8 right-8 w-14 h-14 rounded-full shadow-lg flex items-center justify-center hover:shadow-xl transition-shadow z-40"
          style={{backgroundColor: '#009966'}}
          title="View Chaining Trace"
        >
          <Info className="w-6 h-6 text-white" />
        </button>
      )}

      <footer className="text-center text-sm text-emerald-700 mt-16">
        Explainable AI • Rule-based reasoning • Chemical safety first
      </footer>
    </div>
  );
}
