const sessionPageState = {
    teamName: null,
    sessionName: null,
    players: [],
    visibleServerIds: [],
    visiblePasserIds: [],
    absentPlayerIds: [],
    activeFilterMode: null,
    recentReps: [],
    lastRecordedRep: null,
    selectedServerId: null,
    selectedPasserId: null,
    selectedPassRating: null,
    missedServe: false,
    editingRepId: null,
    savedDraft: null,
    busy: false,
    loaded: false,
};
let initialized = false;
let refreshVersion = 0;

const passToServeRating = [3, 3, 2, 1];
const getElement = (id) => document.getElementById(id);

const request = async (path, options = {}) => {
    if (!await ensureAccessToken()) {
        throw new Error("Sign in to continue.");
    }

    let response;
    try {
        response = await fetch(`/api/servereceive/${path}`, {
            ...options,
            headers: {
                ...(options.headers || {}),
                Authorization: `Bearer ${App.accessToken}`,
            },
        });
    } catch (error) {
        if (!options.method) throw error;
        throw new Error("Connection lost. Check recent reps before trying again.");
    }
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(payload.error || "The request failed. Try again.");
    }
    return payload;
};

const setRecordMessage = (message, isError = false) => {
    const element = getElement("recordResult");
    element.textContent = message;
    element.className = `inline-message${message ? (isError ? " error" : " success") : ""}`;
};

const getSelection = () => {
    const {selectedServerId, selectedPasserId, selectedPassRating, missedServe} = sessionPageState;
    return {selectedServerId, selectedPasserId, selectedPassRating, missedServe};
};

const isReady = () => sessionPageState.selectedServerId !== null && (
    sessionPageState.missedServe ||
    (sessionPageState.selectedPasserId !== null && sessionPageState.selectedPassRating !== null)
);

const filterIds = {
    server: "visibleServerIds",
    passer: "visiblePasserIds",
    absent: "absentPlayerIds",
};

const playerName = (id) => sessionPageState.players.find((player) => player.playerId === id)?.playerName;

const updateControls = () => {
    const state = sessionPageState;
    const editing = state.editingRepId !== null;
    const serveRating = state.missedServe ? 0 : passToServeRating[state.selectedPassRating];
    const recordButton = getElement("recordRepButton");
    const missedButton = getElement("missedServe");

    getElement("recordHeading").textContent = editing ? "Edit rep" : "Record a rep";
    getElement("recordSelection").disabled = !state.loaded || state.busy;
    getElement("derivedServeRating").textContent = `Serve rating · ${serveRating ?? "-"}`;
    getElement("instantScoring").disabled = editing;
    getElement("cancelEditRepButton").hidden = !editing;
    getElement("undoRepButton").disabled = state.busy || !state.lastRecordedRep || editing;
    recordButton.textContent = editing ? "Save changes" : "Record rep";
    recordButton.disabled = !isReady();
    missedButton.setAttribute("aria-pressed", String(state.missedServe));
    missedButton.classList.toggle("selected", state.missedServe);

    for (const [id, value] of [
        ["serverOptions", state.selectedServerId],
        ["passerOptions", state.missedServe ? null : state.selectedPasserId],
        ["passRatingOptions", state.missedServe ? null : state.selectedPassRating],
    ]) {
        for (const button of getElement(id).querySelectorAll("button")) {
            const selected = value !== null && button.dataset.value === String(value);
            button.setAttribute("aria-pressed", String(selected));
            button.classList.toggle("selected", selected);
        }
    }
};

const renderChoices = (containerId, items, onSelect, emptyMessage) => {
    const container = getElement(containerId);
    container.replaceChildren();
    for (const {id, label} of items) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "chip-button";
        button.dataset.value = id;
        button.textContent = label;
        button.addEventListener("click", () => onSelect(id));
        container.appendChild(button);
    }
    if (!items.length) {
        const message = document.createElement("p");
        message.className = "record-empty";
        message.textContent = emptyMessage;
        container.appendChild(message);
    }
};

const presentPlayers = () => {
    const absentIds = new Set(sessionPageState.absentPlayerIds);
    return sessionPageState.players.filter((player) => !absentIds.has(player.playerId));
};

const visiblePlayers = (mode) => {
    const ids = new Set(sessionPageState[filterIds[mode]]);
    const players = presentPlayers().filter(({playerId}) => ids.has(playerId));
    const editing = sessionPageState.editingRepId !== null;
    const selectedId = mode === "server" ? sessionPageState.selectedServerId : sessionPageState.selectedPasserId;
    if (editing && selectedId !== null && !players.some(({playerId}) => playerId === selectedId)) {
        const selected = sessionPageState.players.find(({playerId}) => playerId === selectedId);
        if (selected) players.push(selected);
    }
    return players;
};

const renderPlayerSelectors = () => {
    const toChoice = ({playerId, playerName}) => ({id: playerId, label: playerName});
    renderChoices("serverOptions", visiblePlayers("server").map(toChoice), (id) => {
        // Tapping the current server again expands the roster on small screens.
        const grid = getElement("serverOptions");
        const expand = matchMedia("(max-width: 660px)").matches &&
            sessionPageState.selectedServerId === id && !grid.classList.contains("expanded");
        grid.classList.toggle("expanded", expand);
        sessionPageState.selectedServerId = id;
        updateControls();
    }, "No servers shown. Check player filters.");

    renderChoices("passerOptions", visiblePlayers("passer").map(toChoice), (id) => {
        sessionPageState.selectedPasserId = id;
        sessionPageState.missedServe = false;
        updateControls();
    }, "No receivers shown. Check player filters.");
};

const setFilterIds = (mode, ids) => {
    sessionPageState[filterIds[mode]] = ids;
    if (sessionPageState.editingRepId === null) {
        if (!visiblePlayers("server").some(({playerId}) => playerId === sessionPageState.selectedServerId)) {
            sessionPageState.selectedServerId = null;
        }
        if (!visiblePlayers("passer").some(({playerId}) => playerId === sessionPageState.selectedPasserId)) {
            sessionPageState.selectedPasserId = null;
            sessionPageState.selectedPassRating = null;
        }
    }
    renderFilters();
    renderPlayerSelectors();
    updateControls();
};

const renderFilters = () => {
    const present = presentPlayers();
    const summarize = (mode) => {
        const ids = new Set(sessionPageState[filterIds[mode]]);
        const count = present.filter(({playerId}) => ids.has(playerId)).length;
        return count > 0 && count === present.length ? "All" : String(count);
    };
    getElement("absentFilterSummary").textContent = `${sessionPageState.absentPlayerIds.length} out`;
    getElement("serverFilterSummary").textContent = summarize("server");
    getElement("passerFilterSummary").textContent = summarize("passer");
};

const renderFilterOptions = () => {
    const mode = sessionPageState.activeFilterMode;
    const container = getElement("playerFilterOverlayOptions");
    const complement = getElement("overlaySelectComplementButton");
    const available = mode === "absent" ? sessionPageState.players : presentPlayers();
    container.replaceChildren();
    getElement("playerFilterOverlayTitle").textContent = {
        absent: "Players not here",
        server: "Edit servers",
        passer: "Edit receivers",
    }[mode];
    getElement("overlayShowAllPlayersButton").textContent = mode === "absent" ? "Mark all not here" : "Show all";
    getElement("overlayHideAllPlayersButton").textContent = mode === "absent" ? "Mark everyone here" : "Hide all";
    complement.hidden = mode === "absent";
    complement.textContent = mode === "server" ? "Select non-receivers" : "Select non-servers";

    for (const {playerId, playerName} of available) {
        const label = document.createElement("label");
        label.className = "checkbox-card";
        const input = document.createElement("input");
        input.type = "checkbox";
        input.checked = sessionPageState[filterIds[mode]].includes(playerId);
        input.addEventListener("change", () => {
            const next = new Set(sessionPageState[filterIds[mode]]);
            if (input.checked) next.add(playerId);
            else next.delete(playerId);
            setFilterIds(mode, [...next]);
        });
        label.append(input, playerName);
        container.appendChild(label);
    }
};

const renderRecentReps = () => {
    const tbody = getElement("recentRepsTable").querySelector("tbody");
    const {recentReps} = sessionPageState;
    tbody.replaceChildren();
    getElement("recentCount").textContent = `${recentReps.length} shown`;

    if (!recentReps.length) {
        const row = tbody.insertRow();
        const message = row.insertCell();
        message.colSpan = 4;
        message.className = "record-empty-reps";
        message.textContent = "No reps recorded yet.";
    }

    for (const rep of recentReps) {
        const row = tbody.insertRow();
        const server = row.insertCell();
        server.textContent = rep.serverName || "Unknown server";
        const result = row.insertCell();
        const receiver = document.createElement("span");
        receiver.textContent = rep.missedServe ? "Missed serve" : rep.passerName || "Unknown receiver";
        if (rep.missedServe) receiver.className = "record-miss-text";
        const scores = document.createElement("span");
        scores.className = "record-rep-scores";
        scores.textContent = rep.missedServe
            ? `Serve ${rep.serveRating}`
            : `Pass ${rep.passRating ?? "-"} · Serve ${rep.serveRating}`;
        result.append(receiver, scores);

        const time = document.createElement("time");
        const date = new Date(rep.createdAt);
        if (Number.isNaN(date.getTime())) {
            time.textContent = "-";
        } else {
            const today = date.toDateString() === new Date().toDateString();
            const timeFormat = today ? {} : {month: "short", day: "numeric"};
            time.dateTime = date.toISOString();
            time.title = date.toLocaleString();
            time.textContent = date.toLocaleString([], {...timeFormat, hour: "numeric", minute: "2-digit"});
        }
        row.insertCell().append(time);

        const actions = document.createElement("div");
        actions.className = "rep-row-actions";
        for (const [label, handler] of [
            ["Edit", () => beginEditingRep(rep)],
            ["Delete", () => deleteRep(rep)],
        ]) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = `${label === "Edit" ? "secondary" : "danger"}-button compact-button`;
            button.textContent = label;
            button.setAttribute("aria-label", `${label} rep by ${server.textContent} at ${time.textContent}`);
            button.addEventListener("click", handler);
            actions.appendChild(button);
        }
        row.insertCell().append(actions);
    }
};

const sessionQuery = () => new URLSearchParams({
    teamName: sessionPageState.teamName,
    sessionName: sessionPageState.sessionName,
});

const refreshRecentReps = async () => {
    const version = ++refreshVersion;
    try {
        const payload = await request(`session?${sessionQuery()}`);
        if (version === refreshVersion) {
            sessionPageState.recentReps = payload.recentReps || [];
            renderRecentReps();
        }
    } catch (error) {
        console.error(error);
    }
};

const writeRep = (method, rep) => request("rep", {
    method,
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
        teamName: sessionPageState.teamName,
        sessionName: sessionPageState.sessionName,
        ...rep,
    }),
});

const clearOutcome = () => {
    getElement("serverOptions").classList.remove("expanded");
    sessionPageState.selectedPasserId = null;
    sessionPageState.selectedPassRating = null;
    sessionPageState.missedServe = false;
};

const finishEditing = () => {
    Object.assign(sessionPageState, sessionPageState.savedDraft);
    sessionPageState.editingRepId = null;
    sessionPageState.savedDraft = null;
    setFilterIds("absent", sessionPageState.absentPlayerIds);
};

const beginEditingRep = (rep) => {
    if (sessionPageState.busy) return;
    if (sessionPageState.editingRepId === null) sessionPageState.savedDraft = getSelection();
    sessionPageState.editingRepId = rep.repId;
    sessionPageState.selectedServerId = rep.serverPlayerId;
    sessionPageState.selectedPasserId = rep.missedServe ? null : rep.passerPlayerId;
    sessionPageState.selectedPassRating = rep.missedServe || rep.passRating === null ? null : Number(rep.passRating);
    sessionPageState.missedServe = Boolean(rep.missedServe);
    renderPlayerSelectors();
    updateControls();
    setRecordMessage("");
    document.querySelector(".recording-panel").focus();
};

const recordRep = async () => {
    const state = sessionPageState;
    if (!state.loaded || state.busy || !isReady()) return;
    const editing = state.editingRepId !== null;
    const focused = document.activeElement?.matches(":focus-visible") ? document.activeElement : null;
    const rep = {
        repId: state.editingRepId,
        serverPlayerId: state.selectedServerId,
        passerPlayerId: state.missedServe ? null : state.selectedPasserId,
        passRating: state.missedServe ? null : state.selectedPassRating,
        missedServe: state.missedServe,
    };

    state.busy = true;
    ++refreshVersion;
    updateControls();
    setRecordMessage("Saving rep…");
    let saved = false;
    try {
        const payload = await writeRep(editing ? "PUT" : "POST", rep);
        const previous = state.recentReps.find(({repId}) => repId === rep.repId);
        const savedRep = {
            ...rep,
            repId: editing ? rep.repId : payload.repId,
            serverName: playerName(rep.serverPlayerId) || previous?.serverName,
            passerName: playerName(rep.passerPlayerId) || previous?.passerName,
            serveRating: rep.missedServe ? 0 : passToServeRating[rep.passRating],
            createdAt: previous?.createdAt || new Date().toISOString(),
        };
        if (editing) {
            state.recentReps = state.recentReps.map((oldRep) => oldRep.repId === rep.repId ? savedRep : oldRep);
            if (state.lastRecordedRep?.repId === rep.repId) state.lastRecordedRep = null;
            finishEditing();
        } else {
            if (savedRep.repId != null) {
                state.recentReps = [savedRep, ...state.recentReps].slice(0, 50);
                state.lastRecordedRep = savedRep;
            } else {
                state.lastRecordedRep = null;
            }
            clearOutcome();
        }
        renderRecentReps();
        setRecordMessage(editing ? "Rep updated." : `Recorded · ${savedRep.serverName || "Server"} · ${rep.missedServe ? "Missed serve" : `Pass ${rep.passRating}`}`);
        saved = true;
    } catch (error) {
        setRecordMessage(error.message || "Could not save the rep.", true);
    } finally {
        state.busy = false;
        updateControls();
        if (focused && document.activeElement === document.body) {
            const next = saved && !editing ? getElement("passerOptions").querySelector("button") : focused;
            (next && !next.disabled && next.isConnected ? next : document.querySelector(".recording-panel")).focus();
        }
        void refreshRecentReps();
    }
};

const deleteRep = async (rep, undo = false) => {
    const state = sessionPageState;
    if (state.busy) return;
    if (!undo && !window.confirm(`Delete the rep by ${rep.serverName || "this server"}?`)) return;
    state.busy = true;
    ++refreshVersion;
    updateControls();
    setRecordMessage(undo ? "Undoing rep…" : "Deleting rep…");
    try {
        await writeRep("DELETE", {repId: rep.repId});
        if (state.editingRepId === rep.repId) finishEditing();
        if (state.lastRecordedRep?.repId === rep.repId) state.lastRecordedRep = null;
        state.recentReps = state.recentReps.filter(({repId}) => repId !== rep.repId);
        renderRecentReps();
        setRecordMessage(undo ? "Last rep undone." : "Rep deleted.");
    } catch (error) {
        setRecordMessage(error.message || "Could not delete the rep.", true);
    } finally {
        state.busy = false;
        updateControls();
        void refreshRecentReps();
    }
};

const autoSave = () => {
    if (getElement("instantScoring").checked && sessionPageState.editingRepId === null) void recordRep();
};

const selectRating = (rating) => {
    sessionPageState.selectedPassRating = rating;
    sessionPageState.missedServe = false;
    updateControls();
    autoSave();
};

const selectMiss = () => {
    sessionPageState.missedServe = !sessionPageState.missedServe;
    updateControls();
    if (sessionPageState.missedServe) autoSave();
};

const initializeSessionPage = async () => {
    const page = getElement("servereceiveSessionPage");
    if (initialized || !page) return;
    initialized = true;
    sessionPageState.teamName = page.dataset.teamName;
    sessionPageState.sessionName = page.dataset.sessionName;
    const payload = await request(`session?${sessionQuery()}`);
    const state = sessionPageState;
    state.players = payload.players || [];
    state.visibleServerIds = state.players.map(({playerId}) => playerId);
    state.visiblePasserIds = [...state.visibleServerIds];
    state.recentReps = payload.recentReps || [];
    state.loaded = true;

    const overlay = getElement("playerFilterOverlay");
    const filters = getElement("recordFilters");
    for (const [buttonId, mode] of [
        ["editAbsentPlayersButton", "absent"],
        ["editServerFilterButton", "server"],
        ["editPasserFilterButton", "passer"],
    ]) {
        getElement(buttonId).addEventListener("click", () => {
            if (state.busy) return;
            state.activeFilterMode = mode;
            renderFilterOptions();
            overlay.showModal();
        });
    }
    getElement("closePlayerFilterOverlay").addEventListener("click", () => overlay.close());
    overlay.addEventListener("close", () => {
        state.activeFilterMode = null;
        filters.open = false;
        filters.querySelector("summary").focus();
    });
    const applyBulkFilter = (ids) => {
        setFilterIds(state.activeFilterMode, ids);
        renderFilterOptions();
    };
    getElement("overlayShowAllPlayersButton").addEventListener("click", () => {
        const players = state.activeFilterMode === "absent" ? state.players : presentPlayers();
        applyBulkFilter(players.map(({playerId}) => playerId));
    });
    getElement("overlayHideAllPlayersButton").addEventListener("click", () => applyBulkFilter([]));
    getElement("overlaySelectComplementButton").addEventListener("click", () => {
        const opposite = state.activeFilterMode === "server" ? "passer" : "server";
        const selected = new Set(state[filterIds[opposite]]);
        applyBulkFilter(presentPlayers().map(({playerId}) => playerId).filter((id) => !selected.has(id)));
    });

    getElement("missedServe").addEventListener("click", selectMiss);
    getElement("recordRepButton").addEventListener("click", recordRep);
    getElement("undoRepButton").addEventListener("click", () => {
        if (state.lastRecordedRep) void deleteRep(state.lastRecordedRep, true);
    });
    getElement("cancelEditRepButton").addEventListener("click", () => {
        finishEditing();
        setRecordMessage("Edit cancelled.");
        document.querySelector(".recording-panel").focus();
    });
    document.querySelector(".recording-panel").addEventListener("keydown", (event) => {
        if (state.busy || event.repeat || event.ctrlKey || event.altKey || event.metaKey ||
            event.target.closest("input, summary, .record-filters")) return;
        const key = event.key.toLowerCase();
        if (key === "m") selectMiss();
        else if (key === "r") void recordRep();
        else if (/^[0-3]$/.test(key)) selectRating(Number(key));
        else return;
        event.preventDefault();
    });

    renderChoices("passRatingOptions", passToServeRating.map((_, id) => ({id, label: String(id)})), selectRating);
    renderFilters();
    renderPlayerSelectors();
    renderRecentReps();
    updateControls();
    setRecordMessage("");
};

const maybeInitializeSessionPage = async () => {
    if (!App.accessToken) return;
    try {
        await initializeSessionPage();
    } catch (error) {
        initialized = false;
        console.error(error);
        setRecordMessage(error.message || "Could not load the session.", true);
    }
};

document.addEventListener("DOMContentLoaded", maybeInitializeSessionPage);
window.addEventListener("loggedIn", maybeInitializeSessionPage);
