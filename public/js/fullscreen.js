// Fullscreen button for the public screens only (leader-board, next-race,
// race-countdown, race-flags, records). Moved here from utils.js, so the
// employee pages that use utils.js don't get this button.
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
