import {Item, Direction, dir, dirList, DirectionMark} from "./direction"
import IO from "./io"


Array.prototype.unique = function () {
    return this.filter((c, i) => this.indexOf(c) == i)
}

Array.prototype.remove = function (x) {
    let i = this.indexOf(x)
    if(i>=0)this.splice(i,1)
}

interface LogOption{
    roomnos?: number[]
    pairCell?: Cell[]
    allowRoom?: number
    setDirectionRoom?: number
    confirmCells?: Cell[]
}

export interface EachLog{
    msg: string,
    depth: number,
    step: number,
    option: LogOption
}


export class Log {
    step: number = 0
    logs: EachLog[] = []
    constructor() {
    }

    add(msg: string, option?: LogOption) {

        this.logs.push({
          msg,
          option: option ?? {},
          step: this.step,
          depth: 0  
        })
    }

    sub(msg: string, option?: LogOption) {

        this.logs.push({
          msg,
          option: option ?? {},
          step: this.step,
          depth: 1 
        })

    }

    clear(){
        this.step = 0
        this.logs = []
    }
}

class Board {
    bx:number
    by:number
    list:Cell[][]
    rooms:Room[]
    constructor(bx:number, by:number) {
        this.bx = bx
        this.by = by
        this.list = []
        for (let x = 0; x < bx; x++) {
            let ar:Cell[] = []
            for (let y = 0; y < by; y++) {
                ar.push(new Cell(x,y,this))
            }
            this.list.push(ar)
        }
        this.rooms = []
    }

    clone(log: Log): Board{
        const board = new Board(this.bx, this.by)
        for(const cell of board){
            cell.apply(this.getcell(cell.x, cell.y))
        }
        board.rooms = this.rooms.map(r => r.clone(board))
        return board
    }

    setup(){
        this.makeroom()
        this.detect()
    }

    get isfilled() {
        return this.pendingroom().length == 0
    }

    get roomlength(){
        return this.rooms.length
    }

    getroom(no: number) {
        return this.rooms[no]
    }

    getcell(x:number, y:number) {
        return this.list[x][y]
    }

    getCellForNum(n:number, xmax?:number) {
        xmax = xmax || this.bx
        let y = Math.floor(n / xmax)
        let x = n % xmax
        return this.getcell(x, y)
    }

    allow() {
        let ar:Cell[] = []
        for (let l of this.list) {
            ar = ar.concat(l)
        }
        ar = ar.filter((c) => c.isAllow)
        return ar
    }

    corridorCells() {
        let result:Cell[] = []
        for (let room of this.rooms) {
            let isCorridor = room.isCorridor()
            if (isCorridor.x && room.d?.axis == "x") {
                result.push(room.getPendingCells()[0])
            }
            if (isCorridor.y && room.d?.axis == "y") {
                result.push(room.getPendingCells()[0])
            }
        }
        return result
    }

    inverted() {
        let ar:Cell[] = []
        for (let y = 0; y < this.by; y++) {
            ar = ar.concat(this.list.map((l) => l[y]))
        }
        return ar
    }

    makeroom() {
        for (let cell of this) {
            if (cell.roomno != 999) continue
            let r = new Room(this.roomlength, this)
            this.rooms.push(r)
            r.explore(cell)
        }
    }

    detect() {
        for (let cell of this) {
            let r = cell.right()
            if (r && cell.br) {
                cell.addNeighbor(r)
            }
            let b = cell.bottom()
            if (b && cell.bb) {
                cell.addNeighbor(b)
            }
        }
    }

    pendingroom() {
        return this.rooms.filter((r) => !r.isfill)
    }

    nothasdirectionroom() {
        return this.rooms.filter((r) => r.d == null)
    }

    nothaspairroom() {
        return this.rooms.filter((r) => r.d != null && !r.haspair)
    }

    *[Symbol.iterator]() {
        let ar:Cell[] = []
        for (let l of this.list) {
            ar = ar.concat(l)
        }
        yield* ar
    }

}

interface HuntResult{
    blanks: Cells
    blanks2: Cells
    hit: "wall" | "pair"
    pairallow: Cell
    opttop: Cell
    options: Cells
    pendings: Cells
    isCorridor: boolean
}

type ResultType = "must" | "able" | "not"
interface ResarchResult{
    data: {[key in DirectionMark]: ResultType}
    mustd: Direction | null
    oned: Direction | null
    onlyd: Direction | null
    isblank: boolean
}

export class Cell{
    x:number
    y:number
    content: Item | null
    br:boolean
    bb:boolean
    roomno: number
    isq:boolean
    haspair: boolean

    parent:Board
    dopt:Direction | null
    constructor(x:number, y:number, parent:Board) {
        this.x = x
        this.y = y
        this.content = null
        this.br = false
        this.bb = false
        this.roomno = 999
        this.isq = false
        this.haspair = false
        this.parent = parent
        this.dopt = null
    }

    apply(cell: Cell) {
        this.content = cell.content
        this.br = cell.br
        this.bb = cell.bb
        this.roomno = cell.roomno
        this.isq = cell.isq
        this.haspair = cell.haspair
        this.dopt = cell.dopt
    }

    get text(){
        return this.content?.text ?? ""
    }

    get roomText(){
        return this.room.d?.text ?? ""
    }

    toString(){
        return this.pos()
    }

    addNeighbor(cell:Cell) {
        this.room.addNeighbor(cell.room)
        cell.room.addNeighbor(this.room)
    }

    blank() {
        this.content = dir.B
    }

    setAllow(d:Direction) {
        this.content = d

        let room = this.room

        room.setDirection(d)
        room.allow = this
        room.fillBlank()
    }

    get room() {
        return this.parent.rooms[this.roomno]
    }

    getTarget(d:Direction) {
        let board = this.parent
        let x = this.x
        let y = this.y
        switch(d.name){
            case "U":
                return board.list[x].slice(0, y).reverse()
            case "D":
                return board.list[x].slice(y + 1)
            case "L":
                return board.list
                    .map((b) => b[y])
                    .slice(0, x)
                    .reverse()
            case "R":
                return board.list.map((b) => b[y]).slice(x + 1)
            default:
                return []
        }
    }

    get isPending() {
        return this.content == null
    }

    get isAllow() {
        return this.content?.isAllow ?? false
    }

    isBlank() {
        return this.content?.name == "B"
    }

    isPair(d: Direction){
        return this.content !== null && this.content.isPair(d)
    }

    left() {
        let board = this.parent
        if (this.x == 0) {
            return null
        } else {
            return board.getcell(this.x - 1, this.y)
        }
    }

    top() {
        let board = this.parent
        if (this.y == 0) {
            return null
        } else {
            return board.getcell(this.x, this.y - 1)
        }
    }

    right() {
        let board = this.parent
        if (this.x == board.bx - 1) {
            return null
        } else {
            return board.getcell(this.x + 1, this.y)
        }
    }

    bottom() {
        let board = this.parent
        if (this.y == board.by - 1) {
            return null
        } else {
            return board.getcell(this.x, this.y + 1)
        }
    }

    marry(cell:Cell) {
        this.haspair = true
        cell.haspair = true

        this.room.marry(cell.roomno)
    }

    pos() {
        return `R${this.x}C${this.y}`
    }

    isNeighbor(cell:Cell) {
        return this.room.isNeighbor(cell.room)
    }

    canOption(cell:Cell, d:Direction){
        return !this.isNeighbor(cell) &&
        !cell.isReserved(d) &&
        this.room.canMarry(cell.roomno)
    }
    hunt(d:Item | null, debug=false) {
        let result:HuntResult = {
            blanks: new Cells(),
            blanks2: new Cells(),
            hit: "wall",
            pairallow: new Cell(0,0,this.parent),
            opttop: new Cell(0,0,this.parent),
            options: new Cells(),
            pendings: new Cells(),
            isCorridor: false,
        }
        if(d == null || d.type == "blank") return result
        let target = this.getTarget(d)
        let pd = d.pairDirection()
        let axis = d.axis

        //blanks: 矢印から調べる場合の確定白マス
        //blanks2: 廊下から調べる場合の確定白マス
        //options: 矢印の先にある、相方候補になるマス
        //pendings: 矢印の先の、中身が決まっていないマス



        let isDifferentRoom = false
        let nowroomno = this.roomno
        let iscont = true

        //checkのほう
        for (let cell of target) {
            let canOption = this.canOption(cell, pd)

            if (cell.isAllow) { //矢印にぶつかったら
                if (cell.isPair(d)) {
                    result.hit = "pair"
                    result.pairallow = cell
                }
                break
            }

            if (cell.roomno != nowroomno) {//境界線をまたいだら
                nowroomno = cell.roomno
                isDifferentRoom = true
            }
            if (iscont && (cell.isBlank() || !canOption) ) {
                if (!cell.isPending) continue
                result.blanks.push(cell)
                if (isDifferentRoom) {
                    result.blanks2.push(cell)
                }
            } else {
                if (iscont) {
                    result.isCorridor = cell.room.isCorridor(this)[axis] && cell.room.d == null
                }
                iscont = false

                if (!cell.isPending) continue

                result.pendings.push(cell)
                if (canOption) {
                    result.options.push(cell)
                }
                
            }
        }
        result.opttop = result.options.getcell(0)

        return result
    }

    research(d:Direction, debug?: boolean) {
        let target = this.getTarget(d)
        let pd = d.pairDirection()
        let axis = d.axis

        let result = {
            hit: "wall",
            pairallow: null,
            opttop: null,
            options: new Cells(),
            pendings: new Cells(),
        }

        let cross = 0
        let nowroomno = this.roomno
        let iscont = true

        for (let cell of target) {

            let canOption = this.canOption(cell, pd)
            if (cell.isAllow) {
                if (cell.isPair(d) && !this.isNeighbor(cell)) {
                    result.hit = "pair"
                }
                break
            }
            if (cell.roomno != nowroomno) {
                nowroomno = cell.roomno
                cross++
                if (cell.room.isCorridor(this)[axis]) {
                    if (cross == 1) break
                    if (cell.room.d != null) {
                        if (cell.room.d.isPair(d)) {
                            result.hit = "pairroom" // 自分と向き合う廊下なら終了
                        }
                        break
                    }
                }
            }
            if (cell.isPending) {
                result.pendings.push(cell)
            }
            if (iscont && (cell.isBlank() || !canOption)){
                iscont = true
            } else {
                iscont = false
                if (cell.isPending) {
                    result.options.push(cell)
                }
            }
        }

        return result
    }

    researchAll() {
        let r:ResarchResult = {
            data: {
                "U" : "not",
                "D": "not",
                "L": "not",
                "R": "not"
            },
            mustd: null,
            oned: null,
            onlyd: null,
            isblank: false,
        }
        const DirByType: {[key in ResultType]: Direction[]} = {
            "must": [],
            "able": [],
            "not": []
        }
        for (let d of dirList) {
            let result = this.research(d)
            let resulttype: ResultType
            if (result.hit == "pair" || result.hit == "pairroom") {
                resulttype = result.pendings.length ? "able" : "must"
            } else {
                resulttype = result.options.length ? "able" : "not"
            }
            r.data[d.name] = resulttype
            DirByType[resulttype].push(d)
        }

        const list = Object.values(r.data)

        if (DirByType.not.length == 3) {
            r.onlyd = DirByType.must[0] ?? DirByType.able[0]
        }
        if (DirByType.must.length == 1) {
            r.mustd = DirByType.must[0]
        } else if (DirByType.able.length == 1) {
            r.oned = DirByType.able[0]
        }
        if (DirByType.not.length == 4) {
            r.isblank = true
        }

        return r
    }

    setdopt(d:Direction) {
        this.dopt = d
    }

    isReserved(d:Direction) {
        let conda = this.dopt != null && !this.dopt.is(d)
        let condb = this.room.isReserved(d)
        return conda || condb
    }
}

class Cells {
    cells:Cell[]

    constructor(array: Cell[] = []) {
        array = array || []
        this.cells = array
    }

    get length(){
        return this.cells.length
    }

    push(cell:Cell) {
        this.cells.push(cell)
    }

    isSameRoom() {
        if (!this.length) return false
        return this.cells.every((c) => c.roomno == this.cells[0].roomno)
    }

    includes(cell:Cell) {
        return this.indexOf(cell) !== -1
    }

    indexOf(cell:Cell) {
        for (let i = 0; i < this.cells.length; i++) {
            if (this.cells[i].x == cell.x && this.cells[i].y == cell.y) {
                return i
            }
        }
        return -1
    }

    concat(cells: Cells) {
        this.cells = this.cells.concat(cells.cells)
    }

    getcell(no:number) {
        return this.cells[no]
    }

    blank() {
        for (let cell of this.cells) {
            cell.blank()
        }
    }

    unique() {
        this.cells = this.cells.filter((c, i) => this.indexOf(c) == i)
    }

    *[Symbol.iterator]() {
        yield* this.cells
    }
}

class Room {
    no: number
    cells:Cell[]
    neighbor:number[]
    d:Direction | null
    allow: Cell | null
    parent: Board
    pairno: number | null

    constructor(no:number, parent:Board) {
        this.no = no
        this.cells = []
        this.neighbor = [no]
        this.d = null
        this.allow = null
        this.parent = parent
        this.pairno = null
    }

    clone(parent: Board): Room{
        const room = new Room(this.no, parent)
        room.neighbor = this.neighbor.slice()
        room.d = this.d
        room.cells = parent.list.flat().filter(x => x.roomno == this.no)
        room.allow = this.allow
        room.pairno = this.pairno

        return room
    }

    get isfill(){
        return this.allow !== null
    }

    addcell(cell: Cell) {
        this.cells.push(cell)
        cell.roomno = this.no
    }

    addNeighbor(room:Room) {
        this.neighbor.push(room.no)
        this.neighbor = this.neighbor.unique()
    }

    getcell(no:number) {
        return this.cells[no]
    }

    getPendingCells() {
        return this.cells.filter((c) => c.isPending)
    }

    fillBlank(exclusion?: Cells) {
        exclusion = exclusion || new Cells()
        for (let cell of this.cells) {
            if(exclusion.includes(cell))continue
            if (cell.isPending) cell.blank()
        }
    }

    isNeighbor(room:Room) {
        return this.neighbor.includes(room.no)
    }

    isCorridor(cell?:Cell) {
        let pending = this.getPendingCells()
        let result = {x:false, y:false}
        if (pending.length == 0) return result

        let x = cell ? cell.x : pending[0].x
        let y = cell ? cell.y : pending[0].y

        let isx = pending.every((c) => c.x == x)
        if (isx) {
            let ys = pending.map((c) => c.y)
            for (let yy = Math.min(...ys); yy <= Math.max(...ys); yy++) {
                if (this.parent.getcell(x, yy).roomno != this.no) {
                    isx = false
                }
            }
        }
        let isy = pending.every((c) => c.y == y)
        if (isy) {
            let xs = pending.map((c) => c.x)
            for (let xx = Math.min(...xs); xx <= Math.max(...xs); xx++) {
                if (this.parent.getcell(xx, y).roomno != this.no) {
                    isy = false
                }
            }
        }
        result.x = isx
        result.y = isy
        return result
    }

    canMarry(roomno:number) {
        return this.pairno === null || this.pairno == roomno
    }

    marry(roomno: number) {
        this.setpairno(roomno)
        this.parent.getroom(roomno).setpairno(this.no)
    }

    haspair() {
        return this.pairno !== null
    }

    explore(...cells: Cell[]) {
        let target = new Cells()
        for (let cell of cells) {
            this.addcell(cell)
        }
        for (let cell of cells) {
            if (cell.right() && cell.right()!.roomno === 999 && !cell.br) {
                target.push(cell.right()!)
            }
            if (cell.bottom() && cell.bottom()!.roomno === 999 && !cell.bb) {
                target.push(cell.bottom()!)
            }
            if (cell.top() && cell.top()!.roomno === 999 && !cell.top()!.bb) {
                target.push(cell.top()!)
            }
            if (cell.left() && cell.left()!.roomno === 999 && !cell.left()!.br) {
                target.push(cell.left()!)
            }
        }
        target.unique()
        if (target.length) this.explore(...target)
    }

    setDirection(d:Direction) {
        this.d = d
    }

    pendingCells() {
        let cells = new Cells()
        for (let cell of this) {
            if (cell.isPending) cells.push(cell)
        }
        return cells
    }

    setpairno(no:number) {
        this.pairno = no
    }

    isReserved(d:Direction) {
        return this.d != null && !this.d.is(d)
    }

    *[Symbol.iterator]() {
        yield* this.cells
    }
}





class Solver {
    board: Board
    log: Log

    constructor() {
        this.board = new Board(1,1)
        this.log = new Log()
    }

    analysis() {

        this.solve()

        IO.encodepzpr(this.board)
    }

    solve() {
        this.log.add("開始")
        var a = 1,
            b = 1

            let cnt = 0
        do {
            let c = 0
            do {
                this.basicsolve()
                if (this.board.isfilled) break
                a = this.checkCorridor() + this.checkRoomPair()
                if(c++>10) break
            } while (a)

            if (this.board.isfilled) break
            //b = this.pickalloption()

            if(cnt++>10) break
        } while (b)
        this.log.add("終了")

    }

    basicsolve() {
        var a = 1,b=1,c=1
        let x = 0
        do {
            let y = 0
            do {
                let z = 0
                do {
                    a = this.checkTipOfAllow()
                } while (a && z++ < 5)
                b = this.checkOneCellLeftRoom()
            } while (b && y++<5)

            if (this.board.isfilled) break

            this.checkAllCell()
            c = this.checkOneCellLeftRoom()
            
        } while (c && x++<5)
    }

    checkTipOfAllow() {
        //ペアのいない矢印の先を探索します。
        let cnt = 0

        for (let allow of this.board.allow()) {
            if (allow.haspair) continue

            let d = allow.content as Direction

            let result:HuntResult = allow.hunt(d)

            let pd = d.pairDirection()
            let options = result.options
            let pendings = result.pendings
            let isCorridor = result.isCorridor
            let blanks = result.blanks
            let pair = result.pairallow
            let opttop = result.opttop

            blanks.blank()

            if (result.hit == "pair") {
                if (options.length == 0) {
                    allow.marry(pair)
                    this.log.sub(
                        `\t${allow}と${pair}はペア(間に未確定マスがない)`,
                        { pairCell: [allow, pair]}
                    )
                    cnt++
                } else if (pendings.isSameRoom()) {
                    allow.marry(pair)
                    pendings.blank()
                    this.log.sub(
                        `\t${allow}と${pair}はペア(間の未確定マスが1部屋)`,
                        { pairCell: [allow, pair],
                        confirmCells: pendings.cells}

                    )
                    cnt++
                } else if (isCorridor) {
                    opttop.room.setDirection(pd)
                    this.log.sub(`\t${opttop.roomno}番の部屋は${allow}とペア、${pd}向き(廊下)`,{
                        roomnos: [opttop.roomno],
                        setDirectionRoom: opttop.roomno
                    })
                    cnt++
                }
            } else {
                if (options.length == 1) {
                    allow.marry(opttop)
                    opttop.setAllow(pd)
                    this.log.add(`\t${opttop}が${pd}に確定(${allow}の唯一の相方候補)`, {
                        pairCell: [allow, opttop],
                        allowRoom: opttop.roomno,
                        confirmCells: [opttop]
                    })
                    cnt++
                } else if (options.isSameRoom() && opttop.room.d != null) {
                    opttop.room.fillBlank(options)
                    opttop.room.setDirection(pd)
                    this.log.sub(`\t${opttop.roomno}番の部屋は${allow}とペア、${pd}向き`,{
                        roomnos: [opttop.roomno],
                        setDirectionRoom: opttop.roomno,
                        confirmCells: opttop.room.cells
                    })
                    cnt++
                } else if (blanks.length > 0) {
                    this.log.sub("\t矢印の先の白マスを" + blanks.length + "個確定", {
                        confirmCells: blanks.cells
                    })
                    cnt++
                } else if (isCorridor) {
                    opttop.room.setDirection(pd)
                    this.log.sub(`\t${opttop.roomno}番の部屋は${allow}とペア、${pd}向き(廊下)`,{
                        roomnos: [opttop.roomno],
                        setDirectionRoom: opttop.roomno
                    })
                }
            }
        }
        return cnt
    }

    checkTipOfCorridor() {
        let cnt = 0

        for (let allow of this.board.corridorCells()) {
            let d = allow.room.d as Direction
            let result = allow.hunt(d)
            let pd = d.pairDirection()

            let options = result.options
            let isCorridor = result.isCorridor
            let opttop = result.opttop

            result.blanks2.blank()

            if (result.hit == "pair") {
                if (!isCorridor) continue

                opttop.room.setDirection(pd)
                allow.room.marry(opttop.roomno)
                this.log.sub(`\t${opttop.roomno}番の部屋は${allow.roomno}とペア、${pd}向き(廊下)`,{
                    roomnos: [opttop.roomno, allow.roomno],
                })
                cnt++
            } else {
                if (options.length == 1) {
                    opttop.setAllow(pd)
                    this.log.add(`\t${opttop}が${pd}に確定(${allow.roomno}番の部屋の唯一の相方候補)`,{
                    roomnos: [allow.roomno],
                    allowRoom: opttop.roomno,
                    confirmCells: [opttop]
                })
                    cnt++
                } else if (options.isSameRoom() && opttop.room.d == null) {
                    opttop.room.fillBlank(options)
                    opttop.room.setDirection(pd)
                    allow.room.marry(opttop.roomno)
                    this.log.sub(`\t${opttop.roomno}番の部屋は${allow.roomno}とペア、${pd}向き`,{
                        roomnos: [opttop.roomno, allow.roomno],
                        confirmCells: opttop.room.cells
                    })
                    cnt++
                } else if (result.blanks2.length > 0) {
                    this.log.sub("\t廊下の先の白マスを" + result.blanks2.length + "個確定",{
                        confirmCells: result.blanks2.cells
                    })
                    cnt++
                } else if (isCorridor) {
                    opttop.room.setDirection(pd)
                    allow.room.marry(opttop.roomno)
                    this.log.sub(`\t${opttop.roomno}番の部屋は${allow.roomno}とペア、${pd}向き(廊下)`,{
                        roomnos: [opttop.roomno, allow.roomno]
                    })
                }
            }
        }
        return cnt
    }
    checkOneCellLeftRoom() {
        let cnt = 0,
            board = this.board
        for (let room of board.rooms) {
            let pendingCells = room.getPendingCells()
            if (pendingCells.length == 1) {
                let cell = pendingCells[0]
                let result = cell.researchAll()

                if (room.d != null) {
                    cell.setAllow(room.d)
                    this.log.add(`\t${cell}が${room.d}に確定(未確定マス1、部屋)`,{ 
                        allowRoom: cell.roomno,
                        confirmCells: [cell]
                    })
                    cnt++
                } else if (result.mustd) {
                    cell.setAllow(result.mustd)
                    this.log.add(`\t${cell}が${result.mustd}に確定(未確定マス1、このマスを指す矢印あり)`,{
                            allowRoom: cell.roomno,
                            confirmCells: [cell]
                        }
                    )
                    cnt++
                } else if (result.oned) {
                    cell.setAllow(result.oned)
                    this.log.add(`\t${cell}が${result.oned}に確定(未確定マス1、この方向にしか入らない)`,{
                            allowRoom: cell.roomno,
                            confirmCells: [cell]
                        }
                    )
                    cnt++
                }
            }
        }
        return cnt
    }
    checkAllCell() {


        const blankCells = new Cells()

        for (let cell of this.board) {
            if (!cell.isPending) continue

            let result = cell.researchAll()

            if (result.isblank) {
                blankCells.push(cell)
            }
            if (result.mustd) {
                cell.setdopt(result.mustd)
            }
        }
        if (blankCells.length > 0) {
            blankCells.blank()
            this.log.add(`\t全探索により${blankCells.length}マスの白マスを確定`, {
                confirmCells: blankCells.cells
            })
        }
    }

    pickalloption() {
        let cnt = 0,
            board = this.board
        this.log.sub("ペアになりうる部屋をごにょごにょします(難しい処理)")
        let option:number[][] = []
        for (let room of board.rooms) {
            if (room.haspair()) continue
            let rs
            if (room.allow) {
                let cell = room.allow
                let r = cell.hunt(cell.content)
                rs = r.options
                if (r.hit == "pair" && r.pairallow.room.canMarry(room.no)) rs.push(r.pairallow)
            } else {
                let ds = room.d ? [room.d] : [dir.U,dir.D,dir.L,dir.R]
                rs = new Cells()
                for (let d of ds) {
                    for (let cell of room.pendingCells()) {
                        let r = cell.hunt(d)
                        rs.concat(r.options)
                        if (r.hit == "pair" && r.pairallow.room.canMarry(room.no))
                            rs.push(r.pairallow)
                    }
                }
            }
            option[room.no] = rs.cells.map((c) => c.roomno).unique()
        }
        for (let i = 0; i < option.length; i++) {
            let opt = option[i]
            if (!opt) continue
            option[i] = opt.filter((o) => option[o].includes(i))
        }

        return cnt
	}
	checkCorridor() {
		//未確定の部屋のセルを全探索して、全てのセルが1方向しか向けないとき、その部屋の向きを確定します。
		//名前変えなきゃね
		var cnt = 0, board = this.board
		for (let room of board.rooms) {
			if (room.isfill || room.d != null) continue
			let rs:ResarchResult[] = []
			for (let cell of room.pendingCells()) {
				rs.push(cell.researchAll())
			}
			if (rs.length == 0) {
				continue
			}
			if (rs.every((r) => r.onlyd == rs[0].onlyd) && rs[0].onlyd) {
				room.setDirection(rs[0].onlyd)
				cnt++
				this.log.sub(`\t${room.no}番の部屋は${room.d}向き(全調査)`,{
                    roomnos: [room.no],
                    setDirectionRoom: room.no
                })
			}
		}
		this.checkTipOfCorridor()
		return cnt
	}

    checkRoomPair() {
		//未確定の部屋のセルを全探索して、相方候補になる部屋が定まるとき、それを確定します。
		let cnt = 0,board = this.board
		for (let room of board.rooms) {

            if (room.isfill || room.haspair()) continue
            
			let ds = room.d ? [room.d] : dirList
			let rs = new Cells()
			for (let d of ds) {
				for (let cell of room.pendingCells()) {
					let r = cell.hunt(d)
					rs.concat(r.options)
					if (r.hit == "pair") rs.push(r.pairallow)
				}
			}
	
            if (!rs.isSameRoom()) continue
            
            let cell = rs.getcell(0)
            room.marry(cell.roomno)

            if (room.d != null && cell.room.d == null) {
                cell.room.setDirection(room.d.pairDirection())
                this.log.sub(`\t${cell.roomno}番は${room.no}番とペア、${room.d.pair}向き`,{
                    roomnos: [cell.roomno, room.no],
                    setDirectionRoom: cell.roomno
                })
            } else {
                this.log.sub(`\t${cell.roomno}番は${room.no}番とペア`,{
                    roomnos: [cell.roomno, room.no]
                })
            }
            cnt++
			
		}
		return cnt
	}
}


export {
    Board,
    Solver
}