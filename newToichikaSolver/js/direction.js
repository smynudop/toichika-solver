"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dirStrList = exports.dirList = exports.DD = exports.DU = exports.DR = exports.DL = exports.Direction = void 0;
class Direction {
    constructor(name, text, axis) {
        this.name = name;
        this.text = text;
        this.pair = null;
        this.axis = axis;
    }
    pairDirection() {
        if (this.pair === null)
            return this;
        return this.pair;
    }
    toString() {
        return this.name;
    }
}
exports.Direction = Direction;
exports.DL = new Direction("l", "←", "y");
exports.DR = new Direction("r", "→", "y");
exports.DU = new Direction("u", "↓", "x");
exports.DD = new Direction("d", "↑", "x");
exports.DL.pair = exports.DR;
exports.DR.pair = exports.DL;
exports.DU.pair = exports.DU;
exports.DD.pair = exports.DD;
exports.dirList = [exports.DU, exports.DD, exports.DL, exports.DR];
exports.dirStrList = ["l", "r", "u", "d"];
//# sourceMappingURL=direction.js.map