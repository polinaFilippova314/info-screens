const isDev = process.argv.includes("--dev");
const isAuto = process.argv.includes("--auto");
// AI addition (written by AI): monthly lap records, only with --records
const isRecords = process.argv.includes("--records");
//tests flags
const testFlag = process.argv.includes("--test-flags");
const testSessions = process.argv.includes("--test-sessions");
const testLeaders = process.argv.includes("--test-leaders");
const testNewRace = process.argv.includes("--test-new-race");
const REQUIRED_KEYS = ["RECEPTIONIST_KEY", "SAFETY_KEY", "OBSERVER_KEY"];

const RACE_DURATION_MS = isDev ? 60 * 1000 : 10 * 60 * 1000;

const emptyKeys = [];
for (const key of REQUIRED_KEYS) {
	if (!process.env[key]) {
		emptyKeys.push(key);
	}
}
if (emptyKeys.length !== 0) {
	console.error(`There are missing keys: ${emptyKeys.join(", ")}`);
	usage();
	process.exit(1);
}
function usage() {
	console.error("");
	console.error("Set the keys before starting the server, for example:");
	console.error("  export RECEPTIONIST_KEY=<your_key>");
	console.error("  export SAFETY_KEY=<your_key>");
	console.error("  export OBSERVER_KEY=<your_key>");
	console.error("  npm start");
}
const keys = {
	receptionist: process.env.RECEPTIONIST_KEY,
	observer: process.env.OBSERVER_KEY,
	safety: process.env.SAFETY_KEY,
};

export {
	isAuto,
	isDev,
	isRecords,
	keys,
	RACE_DURATION_MS,
	testFlag,
	testLeaders,
	testNewRace,
	testSessions,
};
