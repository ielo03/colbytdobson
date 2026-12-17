import {getTeamId} from "../utils/dbUtils.mjs";

const get = async (req, res) => {
    if (!req.user?.userId) return res.redirect("/servereceive");
    const teamName = req.params.teamName;

    const teamId = await getTeamId(req.user.userId, teamName);

    if (teamId === -1) {
        return res.redirect(`/servereceive?message=Team ${teamName} not found.`);
    }

    return res.render("servereceiveStats", {
        layout: "tracker",
        compact: true,
        statsPage: true,
        teamPath: "/servereceive/" + encodeURIComponent(teamName),
        page: "Stats",
        title: `${teamName} Stats`,
        loginRequired: "true",
        teamId,
        teamName,
    });
};

export default {
    get,
};
