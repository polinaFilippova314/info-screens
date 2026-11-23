function formatTime(ms) {
  const seconds = ms / 1000;
  const minutes = Math.floor(seconds / 60);
  const leftSeconds = Math.floor(seconds % 60);
  const strSeconds = `${leftSeconds}`;
  return `${minutes}:${strSeconds.padStart(2, "0")}`;
}
function createButton() {
  const btn = document.createElement("button");
  btn.textContent = "Fullscreen";
  btn.type = "button";
  btn.className =
    "fixed bottom-4 right-4 px-4 py-2 rounded-lg bg-white/80 text-black";
  btn.addEventListener("click", () => {
    document.documentElement.requestFullscreen();
  });
  document.body.append(btn);
  document.addEventListener("fullscreenchange", () => {
    const isHidden = document.fullscreenElement ? true : false;
    btn.classList.toggle("hidden", isHidden);
  });
}
createButton();
const modes = {
  safe: "bg-green-500",
  hazard: "bg-yellow-500",
  danger: "bg-red-500",
  finish: "chequered",
};

//double check of click
function areYouSure(onApprove) {
  renderDialog();
  const dialog = document.getElementById("dialog-approve");
  dialog.showModal();
  const cancelBtn = document.getElementById("cancel-btn");
  const approveBtn = document.getElementById("approve-btn");
  cancelBtn.onclick = () => {
    dialog.remove();
  };
  approveBtn.onclick = () => {
    dialog.remove();
    onApprove();
  };
}
//render of dialog
function renderDialog() {
  const dialog = document.createElement("dialog");
  dialog.id = "dialog-approve";
  const title = document.createElement("h3");
  title.textContent = "Are you sure?";
  dialog.append(title);
  const cancelBtn = document.createElement("button");
  cancelBtn.textContent = "Cancel";
  cancelBtn.id = "cancel-btn";
  const approveBtn = document.createElement("button");
  approveBtn.textContent = "Approve";
  approveBtn.id = "approve-btn";
  dialog.append(cancelBtn, approveBtn);
  document.body.append(dialog);
}
