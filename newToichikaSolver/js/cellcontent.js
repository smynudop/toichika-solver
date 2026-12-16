"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AllowByDirection = exports.R = exports.L = exports.D = exports.U = exports.B = exports.P = exports.Allow = exports.CellContent = void 0;
const direction_1 = require("./direction");
class CellContent {
    constructor(data) {
        this.name = data.name;
        this.axis = data.axis;
        this.isFilled = data.isFilled;
        this.text = data.text;
        this.pzpr = data.pzpr;
        this.isAllow = data.isAllow;
        this.direction = direction_1.DU;
    }
    get isPending() {
        return !this.isFilled;
    }
    toString() {
        return this.text;
    }
    is(d) {
        return this.name == d.name;
    }
    isPair(d) {
        return false;
    }
}
exports.CellContent = CellContent;
class Allow extends CellContent {
    constructor(data, d) {
        super(data);
        this.pair = null;
        this.direction = d;
    }
    isPair(d) {
        return this.pair.name === d.name;
    }
    pairDirection() {
        if (this.pair === null)
            return exports.U;
        return this.pair;
    }
}
exports.Allow = Allow;
exports.P = new CellContent({
    name: "p",
    isFilled: false,
    text: "",
    pzpr: ".",
    axis: "",
    isAllow: false
});
exports.B = new CellContent({
    name: "b",
    isFilled: true,
    text: "・",
    pzpr: "+",
    axis: "",
    isAllow: false
});
exports.U = new Allow({
    name: "u",
    axis: "x",
    isFilled: true,
    text: "↑",
    pzpr: "1",
    isAllow: true
}, direction_1.DU);
exports.D = new Allow({
    name: "d",
    axis: "x",
    isFilled: true,
    text: "↓",
    pzpr: "2",
    isAllow: true
}, direction_1.DD);
exports.L = new Allow({
    name: "l",
    axis: "y",
    isFilled: true,
    text: "←",
    pzpr: "3",
    isAllow: true
}, direction_1.DL);
exports.R = new Allow({
    name: "r",
    axis: "y",
    isFilled: true,
    text: "→",
    pzpr: "4",
    isAllow: true
}, direction_1.DR);
exports.U.pair = exports.D;
exports.D.pair = exports.U;
exports.L.pair = exports.R;
exports.R.pair = exports.L;
exports.AllowByDirection = {
    "l": exports.L,
    "r": exports.R,
    "u": exports.U,
    "d": exports.D
};
//# sourceMappingURL=cellcontent.js.map