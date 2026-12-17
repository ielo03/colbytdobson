import {metadata} from "../portfolio/render.mjs";

const get = (req, res) => {
    res.render("resume", {layout: false, metadata: metadata("/resume")});
};

export default {get};
