var hiscores = hiscores || {};
var params = {}

/**
 * URL ?player=guthix will result in object obj["player"] = "guthix"
 * In the same example params["page"] would yield an undefined value
 */
function getParams() {
	let searches = window.location.search.split("?").slice(1);
	var params = {};

	// Since there is a non-zero chance that the URLs get fixed at one point
	// we also might as well support the "&" delimiters
	for (let i = 0; i < searches.length; i += 1) {
		let search = searches[i];
		if (search.indexOf("&") != -1) {
			searches.push(...search.split("&"))
			searches.splice(i, 1);
		}
	}

	for (let i = 0; i < searches.length; i += 1) {
		let param = searches[i].split("=");
		params[ param[0] ] = param[1];
	}

	return params;
}

params = getParams();

hiscores.apiURL = "https://api.2009scape.org:3060";

hiscores.sName = [
	"Attack",
	"Defence",
	"Strength",
	"Hitpoints",
	"Ranged",
	"Prayer",
	"Magic",
	"Cooking",
	"Woodcutting",
	"Fletching",
	"Fishing",
	"Firemaking",
	"Crafting",
	"Smithing",
	"Mining",
	"Herblore",
	"Agility",
	"Thieving",
	"Slayer",
	"Farming",
	"Runecrafting",
	"Hunter",
	"Construction",
	"Summoning",
	"Overall"
]


hiscores.page = 0;
hiscores.world = 1;
hiscores.currentSkillId = "";

hiscores.tableData = [];
hiscores.defaultTableData = [];

hiscores.linkLeftTabSkillNames = (loc = "hiscores") => {
	hiscores.sName.forEach((skill, index) => {
		row = document.getElementsByClassName(`   ${skill}    ico`)[0].addEventListener("click", function (e) {
			e.preventDefault();
			window.location.replace(`./${loc}.html?skill=${index}${hiscores.getFiltersAsURLparams()}`);
		});
	});
	document.getElementsByClassName(`   Overall    ico`)[0].addEventListener("click", function (e) {
		e.preventDefault();
		window.location.replace(`./${loc}.html${hiscores.getFiltersAsURLparams()}`);
	});
}

hiscores.linkLeftTabActivityNames = (loc = "activities") => {
	document.getElementsByClassName(`   Overall    ico`)[0].addEventListener("click", function (e) {
		e.preventDefault();
		window.location.replace(`./${loc}.html${hiscores.getFiltersAsURLparams()}`);
	});
	document.getElementsByClassName(`   Slayer    ico`)[0].addEventListener("click", function (e) {
		e.preventDefault();
		window.location.replace(`./${loc}.html?filter=combat${hiscores.getFiltersAsURLparams()}`);
	});
	document.getElementsByClassName(`   Summoning    ico`)[0].addEventListener("click", function (e) {
		e.preventDefault();
		window.location.replace(`./${loc}.html?filter=miscellaneous${hiscores.getFiltersAsURLparams()}`);
	});
}

hiscores.initializePageArrows = (loc = "hiscores") => {
	if (!params.skill && params.player) {
		document.getElementById("button-up").style.visibility.hidden = 'hidden';
		document.getElementById("button-down").style.visibility.hidden = 'hidden';
	} else {
		document.getElementById("button-up").addEventListener("click", function (e) {
			e.preventDefault();
			if (hiscores.page > 0) {
				hiscores.page--;
			}
			let pageRemovedWindowLocation = window.location.search.split(/\?page=\d*/).join('');
			window.location.replace(`./${loc}.html${pageRemovedWindowLocation}?page=${hiscores.page}`);
		});
		document.getElementById("button-down").addEventListener("click", function (e) {
			e.preventDefault();
			hiscores.page++;
			let pageRemovedWindowLocation = window.location.search.split(/\?page=\d*/).join('');
			window.location.replace(`./${loc}.html${pageRemovedWindowLocation}?page=${hiscores.page}`);
		});
	}
}

hiscores.initalizeRightsideButtons = (loc = "hiscores") => {
	document.getElementById("search_button").addEventListener("click", function (e) {
		e.preventDefault();
		window.location.replace(`./${loc}.html?player=${document.getElementById('search_name').value}${hiscores.getFiltersAsURLparams()}`);
	});

	document.getElementById("search_rank_submit").addEventListener("click", function (e) {
		e.preventDefault();
		if (document.getElementById('search_rank').value) {
			hiscores.loadUserTableByRank(document.getElementById('search_rank').value);
		}
		else {
			hiscores.loadDefaultHSTable();
		}
	});

	document.getElementById("filter_submit").addEventListener("click", function (e) {
		e.preventDefault();
		const ironparam = `?iron=${document.getElementById('check_iron').checked}`;
		const ultironparam = `?ultiron=${document.getElementById('check_ultiron').checked}`;
		const hcironparam = `?hciron=${document.getElementById('check_hciron').checked}`;
		const maxXP = `?maxXP=${document.getElementById("maxXP").value}`;
		const world = `?world=${params.world}`;
		window.location.replace(`./${loc}.html${ironparam}${ultironparam}${hcironparam}${maxXP}${world}`);
	});

	if (document.getElementById("filter_clear")) {
		// Filter clear only appears when filters are present
		document.getElementById("filter_clear").addEventListener("click", function (e) {
			e.preventDefault();
			let pageRemovedFiltersLocation = window.location.search.split(/\?iron=[A-z]+|\?ultiron=[A-z]+|\?hciron=[A-z]+|\?maxXP=[\d\.]+/).join('');
			window.location.replace(`./${loc}.html${pageRemovedFiltersLocation}`);
		})
	}
}

hiscores.changePlaqueWorld = () => {
	document.getElementById("worldplaqueid").innerText = `World ${hiscores.world} Hiscores`;
}

hiscores.updateLegendText = () => {
	//document.getElementById("worldxprate").innerText = `World ${hiscores.world} default XP rate: ${hiscores.world === 1 ? 1 : 5}x`;
}

hiscores.addSkillsAndActivityFilters = () => {
	document.getElementById("button-left").addEventListener("click", function (e) {
		e.preventDefault();
		window.location.replace(`./hiscores.html${hiscores.getFiltersAsURLparams()}`);
	});
	document.getElementById("button-right").addEventListener("click", function (e) {
		e.preventDefault();
		window.location.replace(`./activity.html${hiscores.getFiltersAsURLparams()}`);
	});
}

hiscores.getFiltersAsURLparams = () => {
	let paramz = params.iron ? `?iron=${params.iron}?hciron=${params.hciron}?ultiron=${params.ultiron}?maxXP=${params.maxXP}` : "";
	paramz += params.world ? `?world=${params.world}` : "";
	return paramz;
}

hiscores.formatName = (name, ironStatus = 0, expRate, aposS = false,) => {
	name = name.replaceAll("_", " ");
	name = name.replace(/(^\w|\s\w)/g, match => match.toUpperCase()); // Capitalize first letter of each word
	if (aposS) {
		if (!name.endsWith('s')) {
			name += "'s";
		} else {
			name += "'";
		}
	}

	name = hiscores.getIronIcon(ironStatus) + name;

	let xpRate = 1;
	switch (expRate) {
		case 0x01:
			xpRate = 1;
			break;
		case 0x02:
			xpRate = 2.5;
			break;
		case 0x04:
			xpRate = 5;
			break;
		case 0x08:
			xpRate = 10;
			break;
	}

	if ((params.world === "1" && xpRate != 1) || (params.world === "2" && xpRate != 5)) {
		return name + ` <span style="color: rgba(${Math.max(0, 80 - Math.pow(xpRate, 1.7) * 10)}, 0, 0, 0.4);">${xpRate}x</span>`;
	}

	return name;
}

hiscores.setHeadSkillIcon = (icon) => {
	if (icon.includes(".")) {
		document.getElementById("scores_head_icon").src = icon;
	} else {
		document.getElementById("scores_head_icon").src = `../../site/img/hiscores/skill_icon_${icon.toLowerCase()}1eccb.gif`;
	}
}

hiscores.setHeadSkillText = (text) => {
	document.getElementById("scores_head_skill").innerHTML = text;
}

hiscores.getIronIcon = (ironStatus) => {
	switch (ironStatus) {
		case 0x20:
			return `<img src="../../site/img/osrsimg/ironman.webp" style="height: 11px"> `;
		case 0x40:
			return `<img src="../../site/img/osrsimg/hcim.webp" style="height: 11px"> `;
		case 0x80:
			return `<img src="../../site/img/osrsimg/ultimateironman.webp" style="height: 11px"> `;
		default:
			return "";
	}
}
