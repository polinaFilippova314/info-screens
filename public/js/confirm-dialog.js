//double check of click
function areYouSure(onApprove) {
  renderDialog();
  const dialog = document.getElementById("dialog-approve");
  dialog.showModal();
  dialog.addEventListener("close", () => {
    dialog.remove();
  });
  const cancelBtn = document.getElementById("cancel-btn");
  const approveBtn = document.getElementById("approve-btn");
  cancelBtn.onclick = () => {
    dialog.close();
  };
  approveBtn.onclick = () => {
    dialog.close();
    onApprove();
  };
}
//render of dialog
function renderDialog() {
  const dialog = document.createElement("dialog");
  dialog.id = "dialog-approve";
  const title = document.createElement("h3");
  title.textContent = "Are you sure?";
  title.className = "mb-4 text-xl font-bold italic";
  dialog.append(title);
  const cancelBtn = document.createElement("button");
  cancelBtn.textContent = "Cancel";
  cancelBtn.id = "cancel-btn";
  const approveBtn = document.createElement("button");
  approveBtn.textContent = "Approve";
  approveBtn.id = "approve-btn";
  cancelBtn.type = "button";
  approveBtn.type = "button";
  const baseBtn =
    "min-h-11 flex-1 cursor-pointer rounded px-4 font-bold uppercase focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-highlight";
  cancelBtn.className = `${baseBtn} border border-panel-border bg-surface-raised text-content hover:bg-surface-hover`;
  approveBtn.className = `${baseBtn} bg-green-600 text-white hover:bg-green-700`;
  const buttons = document.createElement("div");
  buttons.className = "flex gap-3";
  buttons.append(cancelBtn, approveBtn);
  dialog.append(buttons);
  document.body.append(dialog);
}
