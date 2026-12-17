import {getSessionId, getTeamId} from "../utils/dbUtils.mjs";

const get = async (req, res) => {
    if (!req.user?.userId) return res.redirect("/servereceive");
    const teamName = req.params.teamName;
    const sessionName = req.params.sessionName;

    const teamId = await getTeamId(req.user.userId, teamName)
    if (teamId === -1) {
        return res.redirect(`/servereceive?message=Team ${teamName} not found.`);
    }

    const sessionId = await getSessionId(teamId, sessionName);
    if (sessionId === -1) {
        return res.redirect(`/servereceive/${teamName}?message=Session ${sessionName} not found.`);
    }

    return res.render("servereceiveSession", {
        layout: "tracker",
        compact: true,
        recordPage: true,
        teamPath: "/servereceive/" + encodeURIComponent(teamName),
        page: "Session",
        title: `Record ${sessionName}`,
        loginRequired: "true",
        teamId: teamId,
        sessionId: sessionId,
        teamName,
        sessionName,
    });
};

export default {
    get
};
