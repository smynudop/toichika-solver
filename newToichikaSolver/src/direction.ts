export type iAxis = "x" | "y" | ""
export type iDirStr = "l" | "r" | "u" | "d"


export class Direction{
    name: iDirStr
    pair: Direction | null
    axis: iAxis
    text: string
    constructor(name:iDirStr, text: string,  axis:iAxis){
        this.name = name
        this.text = text
        this.pair = null
        this.axis = axis
    }

    pairDirection():Direction{
        if(this.pair === null) return this
        return this.pair
    }

    toString(){
        return this.name
    }
}

export const DL = new Direction("l","←", "y")
export const DR = new Direction("r","→", "y")
export const DU = new Direction("u","↑", "x")
export const DD = new Direction("d","↓", "x")

DL.pair = DR
DR.pair = DL
DU.pair = DD
DD.pair = DU

export const dirList = [DU,DD,DL,DR]
export const dirStrList:iDirStr[] = ["l", "r", "u", "d"]