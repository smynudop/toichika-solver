import { Direction, DU, DD, DL, DR, dirList, iDirStr, iAxis, dirStrList } from "./direction"

export interface iCellContent {
    name: string
    axis: iAxis
    isFilled: boolean
    isAllow: boolean
    text: string
    pzpr: string
}

export class CellContent {
    name: string
    axis: iAxis
    isFilled: boolean
    text: string
    pzpr: string
    isAllow: boolean
    direction: Direction
    constructor(data: iCellContent) {
        this.name = data.name
        this.axis = data.axis
        this.isFilled = data.isFilled
        this.text = data.text
        this.pzpr = data.pzpr
        this.isAllow = data.isAllow
        this.direction = DU
    }

    get isPending() {
        return !this.isFilled
    }

    toString() {
        return this.text
    }

    is(d: CellContent) {
        return this.name == d.name
    }

    isPair(d: Direction) {
        return false
    }
}

export class Allow extends CellContent {
    pair: Allow | null

    constructor(data: iCellContent, d: Direction) {
        super(data)
        this.pair = null
        this.direction = d
    }

    isPair(d: Direction) {
        return this.pair!.name === d.name
    }

    pairDirection(): CellContent {
        if (this.pair === null) return U
        return this.pair
    }
}

export const P = new CellContent({ //pending
    name: "p",
    isFilled: false,
    text: "",
    pzpr: ".",
    axis: "",
    isAllow: false
})

export const B = new CellContent({ //blank
    name: "b",
    isFilled: true,
    text: "・",
    pzpr: "+",
    axis: "",
    isAllow: false
})

export const U = new Allow({
    name: "u",
    axis: "x",
    isFilled: true,
    text: "↑",
    pzpr: "1",
    isAllow: true
}, DU)

export const D = new Allow({
    name: "d",
    axis: "x",
    isFilled: true,
    text: "↓",
    pzpr: "2",
    isAllow: true
}, DD)

export const L = new Allow({
    name: "l",
    axis: "y",
    isFilled: true,
    text: "←",
    pzpr: "3",
    isAllow: true
}, DL)

export const R = new Allow({
    name: "r",
    axis: "y",
    isFilled: true,
    text: "→",
    pzpr: "4",
    isAllow: true
}, DR)

U.pair = D
D.pair = U
L.pair = R
R.pair = L


export const AllowByDirection: Record<iDirStr, Allow> = {
    "l": L,
    "r": R,
    "u": U,
    "d": D
}