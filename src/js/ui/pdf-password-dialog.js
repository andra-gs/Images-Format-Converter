/**
 * Accessible, memory-only password dialog for password-protected PDF files.
 *
 * Returns the entered password, or null when the user cancels. The password is
 * never stored outside this request or written to the DOM as text.
 */
export function requestPdfPassword({ fileName, reason = "required", signal } = {}) {
  if (typeof document === "undefined") {
    return Promise.reject(new Error("PDF password entry requires a browser document."));
  }
  if (signal?.aborted) return Promise.resolve(null);

  return new Promise((resolve) => {
    const dialog = document.createElement("dialog");
    dialog.className = "pdf-password-dialog";
    dialog.setAttribute("aria-labelledby", "pdf-password-title");

    const form = document.createElement("form");
    form.method = "dialog";
    form.className = "pdf-password-form";

    const title = document.createElement("h2");
    title.id = "pdf-password-title";
    title.textContent = "PDF password required";

    const description = document.createElement("p");
    description.textContent = reason === "incorrect"
      ? `The password for ${fileName || "this PDF"} was incorrect. Please try again.`
      : `${fileName || "This PDF"} is protected. Enter its password to continue.`;

    const label = document.createElement("label");
    label.htmlFor = "pdf-password-input";
    label.textContent = "Password";

    const input = document.createElement("input");
    input.id = "pdf-password-input";
    input.name = "password";
    input.type = "password";
    input.autocomplete = "off";
    input.required = true;

    const error = document.createElement("p");
    error.className = "pdf-password-error";
    error.setAttribute("role", "alert");
    error.hidden = true;

    const actions = document.createElement("div");
    actions.className = "pdf-password-actions";

    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "pdf-password-cancel";
    cancel.textContent = "Cancel";

    const submit = document.createElement("button");
    submit.type = "submit";
    submit.className = "pdf-password-submit";
    submit.textContent = "Unlock PDF";

    actions.append(cancel, submit);
    form.append(title, description, label, input, error, actions);
    dialog.append(form);
    document.body.append(dialog);

    let settled = false;
    const finish = (password) => {
      if (settled) return;
      settled = true;
      signal?.removeEventListener("abort", onAbort);
      dialog.removeEventListener("cancel", onDialogCancel);
      dialog.close?.();
      dialog.remove();
      input.value = "";
      resolve(password);
    };
    const onAbort = () => finish(null);
    const onDialogCancel = (event) => {
      event.preventDefault();
      finish(null);
    };

    cancel.addEventListener("click", () => finish(null));
    dialog.addEventListener("cancel", onDialogCancel);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const password = input.value;
      if (!password) {
        error.textContent = "Enter a password or choose Cancel.";
        error.hidden = false;
        input.focus();
        return;
      }
      finish(password);
    });
    if (signal?.aborted) {
      finish(null);
      return;
    }
    signal?.addEventListener("abort", onAbort, { once: true });

    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    input.focus();
  });
}
