// Sample track data; adjust measurements and timings before real-world use.
export const tracks = [
	{
		id: "track-1",
		svg: "/images/tracks/track-1.svg",
		lengthMetres: 300,
		minLapMs: 2000,
	},
	{
		id: "track-2",
		svg: "/images/tracks/track-2.svg",
		lengthMetres: 450,
		minLapMs: 3000,
	},
	{
		id: "track-3",
		svg: "/images/tracks/track-3.svg",
		lengthMetres: 600,
		minLapMs: 4000,
	},
	{
		id: "track-4",
		svg: "/images/tracks/track-4.svg",
		lengthMetres: 750,
		minLapMs: 5000,
	},
	{
		id: "track-5",
		svg: "/images/tracks/track-5.svg",
		lengthMetres: 900,
		minLapMs: 6000,
	},
];

export function randomTrack() {
	return tracks[Math.floor(Math.random() * tracks.length)].id;
}
