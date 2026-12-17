const form = document.querySelector("#cocktail-form");
const ingredients = document.querySelector("#ingredients");
const count = document.querySelector("#ingredients-count");
const drink = document.querySelector("#drink");
const output = document.querySelector("#cocktail-recipe");
const status = document.querySelector("#cocktail-status");
const result = document.querySelector(".qc-result");
const button = form.querySelector("button");
const buttonLabel = button.innerHTML;

ingredients.addEventListener("input", () => {
  count.textContent = `${ingredients.value.length} / 500`;
});

function showGenerated(markup) {
  const parsed = new DOMParser().parseFromString(markup, "text/html");
  const fragment = document.createDocumentFragment();
  const allowed = new Set(["H1", "H2", "H3", "H4", "P", "UL", "OL", "LI", "STRONG", "EM", "B", "I", "BR"]);
  function copy(nodes, into) {
    for (const node of nodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        into.append(document.createTextNode(node.textContent));
      } else if (allowed.has(node.nodeName)) {
        const child = document.createElement(node.nodeName.toLowerCase());
        copy(node.childNodes, child);
        into.append(child);
      }
    }
  }
  copy(parsed.body.childNodes, fragment);
  if (!fragment.textContent.trim()) throw new Error("The generator returned an empty recipe.");
  status.textContent = "Generated recipe";
  output.replaceChildren(fragment);
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  result.hidden = false;
  output.replaceChildren();
  result.setAttribute("aria-busy", "true");
  button.disabled = true;
  button.textContent = "Concocting…";
  status.textContent = "Concocting…";
  try {
    const response = await fetch("/api/questionablecocktails/concoct", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ingredients: ingredients.value, drink: drink.value }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || data.error || "Unable to concoct a cocktail.");
    }
    if (typeof data.recipe !== "string") throw new Error("The generator returned an invalid recipe.");
    showGenerated(data.recipe);
  } catch (error) {
    status.textContent = "Recipe unavailable";
    const heading = document.createElement("h2");
    heading.textContent = "The cocktail blew up";
    const message = document.createElement("p");
    message.textContent = error.message || "Unable to concoct a cocktail.";
    output.replaceChildren(heading, message);
  } finally {
    result.setAttribute("aria-busy", "false");
    if (document.activeElement === button || document.activeElement === document.body) {
      result.scrollIntoView({block: "start"});
    }
    button.innerHTML = buttonLabel;
    button.disabled = false;
  }
});
