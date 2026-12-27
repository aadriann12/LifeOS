// Deterministic vector artwork. Coordinates are in the banner viewBox.
export function landscape() {
	let seed = 932;
	const rand = () => {
		seed = (seed * 16807) % 2147483647;
		return seed / 2147483647;
	};
	let svg =
		'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 240" preserveAspectRatio="none"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#b9c9ff"/><stop offset=".58" stop-color="#ffdfde"/><stop offset="1" stop-color="#b1aeef"/></linearGradient><linearGradient id="fog"><stop stop-color="#eeedff"/><stop offset=".3" stop-color="#eeedff"/><stop offset=".64" stop-color="#f0edff" stop-opacity="0"/></linearGradient><radialGradient id="glow"><stop stop-color="#fff5c8"/><stop offset="1" stop-color="#ffdad7" stop-opacity="0"/></radialGradient></defs><rect width="1200" height="240" fill="url(#sky)"/><circle cx="887" cy="104" r="152" fill="url(#glow)"/><circle cx="887" cy="104" r="38" fill="#fffbed"/>';
	for (let i = 0; i < 34; i++)
		svg +=
			'<ellipse cx="' +
			(450 + rand() * 750) +
			'" cy="' +
			(30 + rand() * 76) +
			'" rx="' +
			rand() * 86 +
			'" ry="' +
			rand() * 2 +
			'" fill="white" opacity=".24"/>';
	function ridge(
		points: number[][],
		color: string,
		noise: number,
		forest = 0,
		base = 255,
	) {
		let path = "M" + points[0][0] + " " + base,
			trees = "";
		for (let j = 1; j < points.length; j++) {
			const [x0, y0] = points[j - 1],
				[x1, y1] = points[j];
			for (let x = x0; x < x1; x += 2) {
				const y =
					y0 +
					((y1 - y0) * (x - x0)) / (x1 - x0) +
					noise * (rand() + Math.sin(x / 6) + Math.sin(x / 15));
				path += " L" + x + " " + y.toFixed(1);
				if (forest && rand() < 0.48) {
					const h =
						forest *
						(0.1 + rand() ** 3) *
						Math.min(1, (x - x0 + 10) / 45, (x1 - x + 10) / 30);
					trees += "M" + x + " " + y + "m0 -" + h;
					for (const sign of [1, -1]) {
						for (let l = 1; l < 9; l++)
							trees +=
								"L" +
								(x + sign * h * l * 0.021) +
								" " +
								(y - h + (l * h) / 8) +
								" l" +
								-sign * h * l * 0.012 +
								" " +
								-h * 0.05;
						trees += "L" + x + " " + (y + 4) + "Z M" + x + " " + (y - h);
					}
				}
			}
		}
		svg +=
			'<path fill="' +
			color +
			'" d="' +
			path +
			" L" +
			points.at(-1)?.[0] +
			" " +
			base +
			"Z " +
			trees +
			'"/>';
	}
	ridge(
		[
			[320, 130],
			[550, 80],
			[640, 110],
			[750, 65],
			[808, 108],
			[842, 91],
			[905, 116],
			[1020, 57],
			[1080, 85],
			[1202, 31],
		],
		"#b9afe8",
		2,
	);
	ridge(
		[
			[330, 120],
			[570, 113],
			[636, 82],
			[685, 102],
			[710, 93],
			[784, 132],
			[854, 120],
			[930, 137],
			[1060, 77],
			[1130, 95],
			[1202, 70],
		],
		"#968fda",
		2,
	);
	ridge(
		[
			[360, 80],
			[590, 97],
			[692, 131],
			[755, 137],
			[839, 157],
			[917, 146],
			[989, 125],
			[1035, 120],
			[1202, 75],
		],
		"#7478c6",
		1,
		10,
	);
	svg += '<rect y="154" width="1200" height="90" fill="#b9b8f5"/>';
	for (let i = 0; i < 310; i++)
		svg +=
			'<rect x="' +
			(480 + rand() * 720) +
			'" y="' +
			(154 + rand() * 86) +
			'" width="' +
			rand() * 60 +
			'" height=".9" fill="#f3edff" opacity=".45"/>';
	for (let i = 0; i < 75; i++)
		svg +=
			'<rect x="' +
			(850 + rand() * 55) +
			'" y="' +
			(154 + rand() * 79) +
			'" width="' +
			rand() * 32 +
			'" height="1.5" fill="#fff6da" opacity=".7"/>';
	ridge(
		[
			[260, 136],
			[450, 120],
			[600, 145],
			[740, 176],
			[790, 183],
		],
		"#6668b7",
		1,
		22,
		183,
	);
	ridge(
		[
			[925, 179],
			[1040, 151],
			[1202, 108],
		],
		"#5358a3",
		1,
		33,
		179,
	);
	ridge(
		[
			[995, 210],
			[1070, 190],
			[1202, 139],
		],
		"#383f88",
		1,
		77,
		210,
	);
	ridge(
		[
			[1080, 246],
			[1202, 194],
		],
		"#282e68",
		2,
		117,
	);
	for (const [x, y, s] of [
		[712, 53, 1],
		[748, 36, 0.78],
		[774, 55, 0.6],
		[688, 69, 0.5],
		[935, 64, 0.55],
	])
		svg +=
			'<path transform="translate(' +
			x +
			" " +
			y +
			") scale(" +
			s +
			')" d="M-11 -4Q-4 -5 0 0Q3 -7 11 -8Q4 -5 0 3Z" fill="#494782"/>';
	return svg + '<rect width="1200" height="240" fill="url(#fog)"/></svg>';
}
