import {getTeamId} from "../utils/dbUtils.mjs";

const get = async (req, res) => {
    if (!req.user?.userId) return res.redirect("/servereceive");
    const teamName = req.params.teamName;

    const teamId = await getTeamId(req.user.userId, teamName)

    if (teamId === -1) {
        return res.redirect(`/servereceive?message=Team ${teamName} not found.`);
    }

    return res.render("servereceiveTeam", {
        layout: "tracker",
        page: "Team",
        title: `Manage ${teamName}`,
        loginRequired: "true",
        teamId: teamId,
        teamName,
    });
};

export default {
    get
};
