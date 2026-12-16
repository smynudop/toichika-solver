type ItemMark = "U" | "D" | "L" | "R" | "P" | "B"
export type DirectionMark = "U" | "D" | "L" | "R" 
type AxisMark = "x" | "y"

interface iItem{
    name:ItemMark
    pair:DirectionMark | ""
    axis:AxisMark | ""
    isAllow: boolean
    text:string
    pzpr:string
}

interface iDirection{
    name:DirectionMark
    pair:DirectionMark
    axis:AxisMark
    isAllow: boolean
    text:string
    pzpr:string
}

const B:iItem = { //blank
    name:"B",
    text:"・",
    pzpr:"+",
    pair:"",
    axis:"",
    isAllow:false
}

const U:iDirection = {
    name:"U",
    pair:"D",
    axis:"x",
    text:"↑",
    pzpr:"1",
    isAllow: true
}

const D:iDirection = {
    name:"D",
    pair:"U",
    axis:"x",
    text:"↓",
    pzpr:"2",
    isAllow: true
}

const L:iDirection = {
    name:"L",
    pair:"R",
    axis:"y",
    text:"←",
    pzpr:"3",
    isAllow: true
}

const R:iDirection = {
    name:"R",
    pair:"L",
    axis:"y",
    text:"→",
    pzpr:"4",
    isAllow: true
}

class BlankItem{
    readonly type="blank"
    readonly name:ItemMark
    readonly pair:DirectionMark | ""
    readonly axis:AxisMark | ""
    readonly text:string
    readonly pzpr:string
    readonly isAllow:false = false
    constructor(data:iItem){
        this.name = data.name
        this.pair = data.pair
        this.axis = data.axis
        this.text = data.text
        this.pzpr = data.pzpr
    }

    toString(){
        return this.name
    }

    is(d:Direction){
        return this.name == d.name
    }

    isPair(d:Direction){
        return this.pair == d.name
    }

    pairDirection():Direction | null{
        const pair = this.pair
        if(pair == "") return null
        return dir[pair] 
    }
}

class Direction{
    readonly type ="direction"
    readonly name:DirectionMark
    readonly pair:DirectionMark
    readonly axis:AxisMark
    readonly text:string
    readonly pzpr:string
    readonly isAllow:true = true
    constructor(data:iDirection){
        this.name = data.name
        this.pair = data.pair
        this.axis = data.axis
        this.text = data.text
        this.pzpr = data.pzpr
    }
    toString(){
        return this.name
    }

    is(d:Direction): boolean{
        return this.name == d.name
    }

    isPair(d:Direction): boolean{
        return this.pair == d.name
    }
     pairDirection():Direction{
        return dir[this.pair]
    }
}

type Item = BlankItem | Direction

const dir = {
    B:new BlankItem(B),
    L:new Direction(L),
    R:new Direction(R),
    U:new Direction(U),
    D:new Direction(D),
} as const


const dirList = [dir.U,dir.D,dir.L,dir.R] as const

export {
    Item,
    Direction,
    dir,
    dirList
}