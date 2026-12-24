var hiscores = hiscores || {};

// Fetch functions
hiscores.loadDefaultHSTable = () => {
	hiscores.page = 0;
	hiscores.loadSkillTable(24);
}

hiscores.loadUserTable = (username) => {
	username = username.split("%20").join(" ");

	fetch(`${hiscores.apiURL}`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify({ type: 2, name: username })
	}).then(response => response.json()).then(result => {
		document.getElementById('search_name').style.color = 'black';

		hiscores.type = result.type;
		if (result.type == 16) {
			hiscores.id = result.id;
			throw "Query failed: " + result.id;
		}

		hiscores.rows = result.rows;
		hiscores.populatePlayerHSTable();
		hiscores.setHeadSkillText(hiscores.formatName(username, 0, 0, true));
	}).catch(error => {
		document.getElementById('search_name').style.color = 'red';
		document.getElementById('search_name').value = 'Player not found!';
		console.log('error', error);
		hiscores.loadDefaultHSTable();
	});
}

hiscores.loadUserTableByRank = (rank) => {
	fetch(`${hiscores.apiURL}`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify({ type: 2, rank: rank })
	}).then(response => response.json()).then(result => {
		hiscores.type = result.type;
		if (result.type == 16) {
			hiscores.id = result.id;
			throw "Query failed: " + result.id;
		}

		hiscores.rows = result.rows;
		hiscores.populatePlayerHSTable();
		hiscores.setHeadSkillText(hiscores.formatName(result.rows[0].name, 0, 0, true));
	}).catch(error => {
		console.log('error', error);
		hiscores.loadDefaultHSTable();
	});
}

// Populate functions
hiscores.populateSkillHSTable = () => {
	for (let i = 0; i < 25; i++) {
		row = document.getElementsByClassName(`row row${i + 1}`)[0];
		const playerData = hiscores.rows[i];

		row.childNodes[1].replaceWith(document.createElement("td"));
		row.childNodes[1].className = "rankCol";
		row.childNodes[1].innerHTML = playerData.rank;

		row.childNodes[3].replaceWith(document.createElement("td"));
		row.childNodes[3].className = "alL";
		row.childNodes[3].innerHTML = `<a href="./hiscores.html${playerData ? "?player=" + playerData.name : ""}${hiscores.getFiltersAsURLparams()}">${playerData ? hiscores.formatName(playerData.name, playerData.iron_mode, playerData.exp_multiplier) : ""}</a>`;

		row.childNodes[5].replaceWith(document.createElement("td"));
		row.childNodes[5].className = "alL";
		row.childNodes[5].innerHTML = playerData ? playerData.level : "";

		row.childNodes[7].replaceWith(document.createElement("td"));
		row.childNodes[7].className = "alL";
		row.childNodes[7].innerHTML = playerData ? playerData.xp.toLocaleString() : "";
	}
}

hiscores.populatePlayerHSTable = () => {
	/*
	 * TODO: Not part of the data yet
	switch (Number(hiscores.tableInfo.iron_mode)) {
		case 1:
			hiscores.setHeadSkillIcon("../../site/img/osrsimg/ironman.webp");
			break;
		case 2:
			hiscores.setHeadSkillIcon("../../site/img/osrsimg/hcim.webp");
			break;
		case 3:
			hiscores.setHeadSkillIcon("../../site/img/osrsimg/ultimateironman.webp");
			break;
		default:
			hiscores.setHeadSkillIcon("Constitution");
	}
	*/

	for (let i = 0; i < 25; i++) {
		row = document.getElementsByClassName(`row row${i + 1}`)[0];

		row.childNodes[1].replaceWith(document.createElement("td"));
		row.childNodes[1].className = "rankCol";
		row.childNodes[1].innerHTML = hiscores.rows[i].rank;

		row.childNodes[3].replaceWith(document.createElement("td"));
		row.childNodes[3].className = "alL";
		row.childNodes[3].innerHTML = `<a href="./hiscores.html?skill=${i}?player=${hiscores.rows[i].name}${hiscores.getFiltersAsURLparams()}">${hiscores.sName[i]}</a>`;

		row.childNodes[5].replaceWith(document.createElement("td"));
		row.childNodes[5].className = "alL";
		row.childNodes[5].innerHTML = hiscores.rows[i].level;

		row.childNodes[7].replaceWith(document.createElement("td"));
		row.childNodes[7].className = "alL";
		row.childNodes[7].innerHTML = hiscores.rows[i].xp.toLocaleString();
	}
}

hiscores.loadSkillTable = (skillId) => {
	hiscores.setHeadSkillText(hiscores.sName[skillId]);
	hiscores.setHeadSkillIcon(hiscores.sName[skillId]);

	fetch(`${hiscores.apiURL}`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify({ type: 1, id: skillId, page: hiscores.page })
	}).then(response => response.json()).then(result => {

		hiscores.type = result.type;
		hiscores.id = result.id;
		if (result.type == 16) {
			throw "Query failed: " + result.id;
		}

		hiscores.page = result.page;
		hiscores.rows = result.rows;
		hiscores.populateSkillHSTable();
	}).catch(error => {
		console.log('error', error);
	});
}

hiscores.loadUserInSkillTable = (skillId, username) => {
	hiscores.setHeadSkillText(hiscores.sName[skillId]);
	hiscores.setHeadSkillIcon(hiscores.sName[skillId]);

	username = username.split("%20").join(" ");
	fetch(`${hiscores.apiURL}`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify({ type: 3, id: skillId, name: username })
	}).then(response => response.json()).then(result => {

		hiscores.type = result.type;
		hiscores.id = result.id;
		if (result.type == 16) {
			throw "Query failed: " + result.id;
		}

		hiscores.page = result.page;
		hiscores.rows = result.rows;
		hiscores.populateSkillHSTable();
	}).catch(error => {
		console.log('error', error);
	});
}

if (params.world) {
	hiscores.world = Number(params.world);
}
if (params.page) {
	hiscores.page = Number(params.page);
}

if (params.skill) {
	if (params.player && !params.page) {
		hiscores.loadUserInSkillTable(params.skill, params.player);
	} else {
		hiscores.loadSkillTable(params.skill);
	}
} else if (params.player) {
	hiscores.loadUserTable(params.player);
} else {
	hiscores.loadSkillTable(24);
}

if (params.iron) {
	document.getElementById('check_iron').checked = params.iron === "true";

	document.getElementById("filter_submit").value = "Filter";
	document.getElementById("filter_div").style.height = "134px";
	// Add disable button
	document.getElementById("filter_clear_div").innerHTML = `<input id="filter_clear" type="submit" name="submit" class="buttonmedium" value="Clear" style="margin-top: 2px;">`
} else {
	document.getElementById("filter_clear_div").innerHTML = "";
	// Change width to 134 minus button size
	document.getElementById("filter_div").style.height = "110px";
}
if (params.ultiron) {
	document.getElementById('check_ultiron').checked = params.ultiron === "true";
}
if (params.hciron) {
	document.getElementById('check_hciron').checked = params.hciron === "true";
}
if (params.maxXP) {
	document.getElementById('maxXP').value = params.maxXP;
	document.getElementById('maxXPoutput').innerHTML = params.maxXP;
}

hiscores.initializePageArrows();
hiscores.initalizeRightsideButtons();
hiscores.linkLeftTabSkillNames();
hiscores.changePlaqueWorld();
hiscores.updateLegendText();
hiscores.addSkillsAndActivityFilters();
