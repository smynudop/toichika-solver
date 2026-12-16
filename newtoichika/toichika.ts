let board
let mode = "url"

class Board {
    bx:number
    by:number
    list: Cell[][]
    rooms: Room[]
    roomlength: number

    constructor(bx, by) {
        this.bx = bx
        this.by = by
        this.list = []
        for (let x = 0; x < bx; x++) {
            let ar:Cell[] = []
            for (let y = 0; y < by; y++) {
                let cell = new Cell(x,y,this)
                ar.push(cell)
            }
            this.list.push(ar)
        }
        this.rooms = []
        this.roomlength = 0
    }

    getroom(no) {
        return this.rooms[no]
    }

    getcell(x, y) {
        return this.list[x][y]
    }

    getCellForNum(n, xmax) {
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
        ar = ar.filter((c) => c.isAllow())
        return ar
    }

    corridorCells() {
        let result:Cell[] = []
        for (let room of this.rooms) {
            if (room.isCorridor().x && (room.d == "u" || room.d == "d")) {
                result.push(room.getPendingCells()[0])
            }
            if (room.isCorridor().y && (room.d == "l" || room.d == "r")) {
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
            if (cell.room.no === null) {
                let r = new Room(this.roomlength, this)
                this.rooms.push(r)
                this.roomlength++
                r.explore(cell)
            }
        }
    }

    detect() {
        for (let cell of this) {
            if (cell.right() && cell.br) {
                cell.addNeighbor(cell.right())
            }
            if (cell.bottom() && cell.bb) {
                cell.addNeighbor(cell.bottom())
            }
        }
    }

    pendingroom() {
        return this.rooms.filter((r) => !r.isfill)
    }

    nothasdirectionroom() {
        return this.rooms.filter((r) => !r.d)
    }

    nothaspairroom() {
        return this.rooms.filter((r) => r.d && !r.haspair)
    }

    *[Symbol.iterator]() {
        let ar:Cell[] = []
        for (let l of this.list) {
            ar = ar.concat(l)
        }
        yield* ar
    }
}

interface researchResult{
    data:string[],
    ismust: boolean,
    mustd: string | null,
    isone: boolean,
    oned: string|null,
    isonly: boolean,
    onlyd: string| boolean,
    isblank: boolean,
}

interface huntResult{
    blanks: Cells
    blanks2:Cells
    hit: string
    pairallow: Cell | null
    opttop: Cell | null
    options: Cells
    pendings: Cells
    isCorridor: boolean
}

class Cell {
    x:number
    y:number
    content:string
    br:boolean
    bb:boolean
    room: Room
    possibility:{[key:string]:boolean}
    parent: Board
    haspair:boolean

    constructor(x:number, y:number, parent:Board) {
        this.x = x
        this.y = y

        this.content = "p"
        this.br = false
        this.bb = false
        this.room = null
        this.parent = parent
        this.haspair = false

        this.possibility = {
            u: true,
            d: true,
            l: true,
            r: true,
        }
    }

    addNeighbor(cell:Cell | null) {
        if(!cell) return false
        this.room.addNeighbor(cell.room)
        cell.room.addNeighbor(this.room)
    }

    blank() {
        this.content = "b"
    }

    allow(d) {
        this.content = d

        let room = this.room
        room.isfill = true
        room.setDirection(d)
        room.allowx = this.x
        room.allowy = this.y
        room.fillBlank()

    }


    getTarget(d:string) {
        let board = this.parent
        let x = this.x
        let y = this.y
        if (d == "u") {
            return board.list[x].slice(0, y).reverse()
        } else if (d == "d") {
            return board.list[x].slice(y + 1)
        } else if (d == "l") {
            return board.list
                .map((b) => b[y])
                .slice(0, x)
                .reverse()
        } else if (d == "r") {
            return board.list.map((b) => b[y]).slice(x + 1)
        }
    }

    isPending() {
        return this.content == "p"
    }

    isAllow() {
        return this.content != "p" && this.content != "b"
    }

    isBlank() {
        return this.content == "b"
    }

    isInRegion(region) {
        for (let cell of region) {
            if (this.x == cell.x && this.y == cell.y) {
                return true
            }
        }
        return false
    }

    left() {
        if (!this.parent) return null
        let board = this.parent
        if (this.x == 0) {
            return null
        } else {
            return board.getcell(this.x - 1, this.y)
        }
    }

    top() {
        if (!this.parent) return null
        let board = this.parent
        if (this.y == 0) {
            return null
        } else {
            return board.getcell(this.x, this.y - 1)
        }
    }

    right() {
        if (!this.parent) return null
        let board = this.parent
        if (this.x == board.bx - 1) {
            return null
        } else {
            return board.getcell(this.x + 1, this.y)
        }
    }

    bottom() {
        if (!this.parent) return null
        let board = this.parent
        if (this.y == board.by - 1) {
            return null
        } else {
            return board.getcell(this.x, this.y + 1)
        }
    }

    marry(cell) {
        this.haspair = true
        cell.haspair = true

        this.room.marry(cell.room.no)
    }

    pos() {
        return `R${this.x}C${this.y}`
    }

    topzpr() {
        let ds = { u: 1, d: 2, l: 3, r: 4, b: "+", p: "." }
        return ds[this.content]
    }
    isNeighbor(cell) {
        return this.room.isNeighbor(cell.room)
    }
    hunt(d, debug) {
        let target = this.getTarget(d)!
        let pd = paird(d)

        //blanks: 矢印から調べる場合の確定白マス
        //blanks2: 廊下から調べる場合の確定白マス
        //options: 矢印の先にある、相方候補になるマス
        //pendings: 矢印の先の、中身が決まっていないマス

        let result:huntResult = {
            blanks: new Cells(),
            blanks2: new Cells(),
            hit: "wall",
            pairallow: null,
            opttop: null,
            options: new Cells(),
            pendings: new Cells(),
            isCorridor: false,
        }

        let cross = 0
        let nowroomno = this.room.no
        let iscont = true
        let istestbreak = false
        let breakflg = false

        //checkのほう
        for (let cell of target) {
            if (debug) console.log(cell.x, cell.y)
            if (cell.isAllow()) {
                //矢印にぶつかったら
                if (cell.content == pd) {
                    result.hit = "pair"
                    result.pairallow = cell
                }
                if (debug) console.log("矢印です。探索を終了します")
                break
            }
            if (cell.room.no != nowroomno) {
                //境界線をまたいだら
                nowroomno = cell.room.no
                cross++
                if (debug) console.log("境界をまたぎました")
            }
            if (
                iscont &&
                (cell.isBlank() ||
                    this.isNeighbor(cell) ||
                    cell.isReserved(pd) ||
                    !this.room.canMarry(cell.room.no))
            ) {
                if (debug) console.log("このマスは白マスのようです")
                if (cell.isPending()) {
                    result.blanks.push(cell)
                    if (cross > 0) {
                        result.blanks2.push(cell)
                    }
                }
            } else {
                if (debug) console.log("このマスは白マスじゃないようです")
                if (iscont) {
                    result.isCorridor = cell.room.isCorridor(this, d) && !cell.room.d
                }
                //if(cell.room.isCorridor(this, d)) breakflg = true
                iscont = false
                if (cell.isPending()) {
                    result.pendings.push(cell)
                    if (
                        !this.isNeighbor(cell) &&
                        !cell.isReserved(pd) &&
                        this.room.canMarry(cell.room.no)
                    ) {
                        result.options.push(cell)
                    }
                }
            }
        }
        result.opttop = result.options.getcell(0)

        return result
    }

    research(d:string, debug?:boolean) {
        let target = this.getTarget(d)!
        let pd = paird(d)

        let result = {
            hit: "wall",
            pairallow: null,
            opttop: null,
            options: new Cells(),
            pendings: new Cells(),
        }

        let cross = 0
        let nowroomno = this.room.no
        let iscont = true

        for (let cell of target) {
            if (cell.isAllow()) {
                if (cell.content == pd && !this.isNeighbor(cell)) {
                    result.hit = "pair"
                }
                break
            }
            if (cell.room.no != nowroomno) {
                nowroomno = cell.room.no
                cross++
                if (cell.room.isCorridor(this, d)) {
                    if (cross == 1) {
                        break
                    } else if (cell.room.d) {
                        if (cell.room.d == pd) {
                            result.hit = "pairroom" // 自分と向き合う廊下なら終了
                        }
                        break
                    }
                }
            }
            if (cell.isPending()) {
                result.pendings.push(cell)
            }
            if (
                iscont &&
                (cell.isBlank() ||
                    this.isNeighbor(cell) ||
                    cell.isReserved(pd) ||
                    !cell.room.canMarry(this.room.no))
            ) {
                iscont = true
            } else {
                iscont = false
                if (cell.isPending()) {
                    result.options.push(cell)
                }
            }
        }

        return result
    }

    researchAll() {
        var dl = ["u", "d", "l", "r"]
        let m = 0,
            a = 0,
            n = 0
        let r:researchResult = {
            data: [],
            ismust: false,
            mustd: null,
            isone: false,
            oned: null,
            isonly: false,
            onlyd: true,
            isblank: false,
        }
        for (let d of dl) {
            let result = this.research(d)
            if (result.hit == "pair" || result.hit == "pairroom") {
                if (result.pendings.length == 0) {
                    r.data.push("must")
                    m++
                } else {
                    r.data.push("able")
                    a++
                }
            } else {
                if (result.options.length == 0) {
                    r.data.push("not")
                    n++
                } else {
                    r.data.push("able")
                    a++
                }
            }
        }

        if (m + a == 1) {
            r.isonly = true
            r.onlyd = dl[r.data.indexOf("must") + r.data.indexOf("able") + 1]
        }
        if (m == 1) {
            r.ismust = true
            r.mustd = dl[r.data.indexOf("must")]
        } else if (a == 1) {
            r.isone = true
            r.oned = dl[r.data.indexOf("able")]
        }
        if (n == 4) {
            r.isblank = true
        }
        return r
    }

    setdopt(d) {
        /* 要記述 */
    }

    isReserved(d) {
        let conda = this.dopt && this.dopt != d
        let condb = this.room.isReserved(d)
        return conda || condb
    }
}

class Cells {
    cells: Cell[]

    constructor(array?:Cell[]) {
        array = array || []
        this.cells = array
    }

    get length(){
        return this.cells.length
    }

    push(cell) {
        this.cells.push(cell)
    }

    isSameRoom() {
        if (!this.length) return false
        return this.cells.every((c) => c.room.no == this.cells[0].room.no)
    }

    includes(cell) {
        return this.indexOf(cell) !== -1
    }

    indexOf(cell) {
        for (let i = 0; i < this.cells.length; i++) {
            if (this.cells[i].x == cell.x && this.cells[i].y == cell.y) {
                return i
            }
        }
        return -1
    }

    concat(cells) {
        this.cells = this.cells.concat(cells.cells)
    }

    getcell(no) {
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
    isfill: boolean
    d: string | null
    allowx: number | null
    allowy: number | null
    parent: Board

    pairno: number | null
    pairopt: number[] | null
    constructor(no:number, parent:Board) {
        this.no = no
        this.cells = []
        this.neighbor = []
        this.isfill = false
        this.d = null
        this.allowx = null
        this.allowy = null
        this.parent = parent
        this.pairno = null
        this.pairopt = null
    }

    addcell(cell) {
        this.cells.push(cell)
        cell.room.no = this.no
    }

    addNeighbor(room) {
        this.neighbor.push(room.no)
        this.neighbor = this.neighbor.filter((x, i, self) => self.indexOf(x) === i)
    }

    getcell(no) {
        return this.cells[no]
    }

    getPendingCells() {
        return this.cells.filter((c) => c.isPending())
    }

    fillBlank() {
        for (let cell of this.cells) {
            if (cell.isPending()) {
                cell.blank()
            }
        }
    }

    isNeighbor(room) {
        return this.neighbor.includes(room.no)
    }

    isCorridor(cell?, d?) {
        let pending = this.getPendingCells()
        if (pending.length == 0) return false

        let x, y
        if (cell) {
            x = cell.x
            y = cell.y
        } else {
            x = pending[0].x
            y = pending[0].y
        }

        let isx = pending.every((c) => c.x == x)
        if (isx) {
            let ys = pending.map((c) => c.y)
            for (let yy = Math.min(...ys); yy <= Math.max(...ys); yy++) {
                if (this.parent.getcell(x, yy).room.no != this.no) {
                    isx = false
                }
            }
        }
        let isy = pending.every((c) => c.y == y)
        if (isy) {
            let xs = pending.map((c) => c.x)
            for (let xx = Math.min(...xs); xx <= Math.max(...xs); xx++) {
                if (this.parent.getcell(xx, y).room.no != this.no) {
                    isy = false
                }
            }
        }

        if (d == "l" || d == "r") {
            return isy
        } else if (d == "u" || d == "d") {
            return isx
        } else {
            return { x: isx, y: isy }
        }
    }

    canMarry(roomno) {
        if (this.pairopt) {
            return this.pairopt.includes(roomno)
        }
        return this.pairno === null || this.pairno == roomno
    }

    marry(roomno) {
        this.setpairno(roomno)
        this.parent.getroom(roomno).setpairno(this.no)
    }

    haspair() {
        return this.pairno !== null
    }

    explore(...cells) {
        let target = new Cells()
        for (let cell of cells) {
            this.addcell(cell)
        }
        for (let cell of cells) {
            if (cell.right() && cell.right().room.no === null && !cell.br) {
                target.push(cell.right())
            }
            if (cell.bottom() && cell.bottom().room.no === null && !cell.bb) {
                target.push(cell.bottom())
            }
            if (cell.top() && cell.top().room.no === null && !cell.top().bb) {
                target.push(cell.top())
            }
            if (cell.left() && cell.left().room.no === null && !cell.left().br) {
                target.push(cell.left())
            }
        }
        target.unique()
        if (target.length) this.explore(...target)
    }

    setDirection(d) {
        this.d = d
    }

    pendingCells() {
        let cells = new Cells()
        for (let cell of this) {
            if (cell.isPending()) cells.push(cell)
        }
        return cells
    }

    setpairno(no) {
        this.pairno = no
    }

    isReserved(d) {
        return this.d && this.d != d
    }

    *[Symbol.iterator]() {
        yield* this.cells
    }
}

class IO {
    static decode() {
        if (mode == "url") {
            this.decodeURL()
        } else {
            this.decodeBorder()
        }
    }

    static decodeURL() {
        var url = $("#url").val()
        $("#log").empty()

        var para = String(url).split("/")
        let bx = +para[para.length - 3] 
        let by = +para[para.length - 2]
        var btext = para[para.length - 1]

        board = new Board(bx, by)

        let vbtextlength = Math.ceil(((bx - 1) * by) / 5)
        for (let i = 0; i < vbtextlength; i++) {
            var isb = parseInt(btext[i], 32).toString(2)
            isb = ("00000" + isb).slice(-5)

            for (let j = 0; j < 5; j++) {
                if (i * 5 + j >= (bx - 1) * by) break
                board.getCellForNum(i * 5 + j, bx - 1).br = +isb[j]
            }
        }

        btext = btext.slice(vbtextlength)

        let wbtextlength = Math.ceil((bx * (by - 1)) / 5)
        for (let i = 0; i < wbtextlength; i++) {
            var isb = parseInt(btext[i], 32).toString(2)
            isb = ("00000" + isb).slice(-5)
            for (let j = 0; j < 5; j++) {
                if (i * 5 + j >= (by - 1) * bx) break
                board.getCellForNum(i * 5 + j).bb = +isb[j]
            }
        }

        btext = btext.slice(wbtextlength)

        board.makeroom()

        var c = 0
        for (let i = 0; i < btext.length; i++) {
            var n = parseInt(btext[i], 36)
            if (n <= 4) {
                let cell = board.getCellForNum(c)
                let d = ["", "u", "d", "l", "r"][n]
                cell.allow(d)
                cell.isq = true
                c++
            } else {
                c = c + (n - 4)
            }
        }

        board.detect()
        board.log.add("URLの解析が完了しました。\n")

        makeBoard()
        refreshBoard()
    }

    static decodeBorder() {
        $("#log").empty()

        var border = String($("#border").val()).trim().split("\n")
        let by = (border.length - 1) / 2
        let bx = (border[0].length - 1) / 2

        board = new Board(bx, by)

        for (let cell of board) {
            let y = cell.y
            let x = cell.x
            cell.br = border[y * 2 + 1][x * 2 + 2] != "　"
            cell.bb = border[y * 2 + 2][x * 2 + 1] != "　"
        }

        board.makeroom()
        board.detect()

        board.log.add("URLの解析が完了しました。\n")

        makeBoard()
        refreshBoard()
    }

    static encodepzpr() {
        var txt = ""
        txt =
            txt + "pzprv3\ntoichika\n" + board.by + "\n" + board.bx + "\n" + board.roomlength + "\n"
        for (let cell of board.inverted()) {
            txt = txt + cell.room.no + " "
            if (cell.x == board.bx - 1) txt += "\n"
        }
        for (let cell of board.inverted()) {
            if (cell.isq) {
                txt = txt + cell.topzpr() + " "
            } else {
                txt = txt + ". "
            }

            if (cell.x == board.bx - 1) txt += "\n"
        }
        for (let cell of board.inverted()) {
            if (!cell.isq) {
                txt = txt + cell.topzpr() + " "
            } else {
                txt = txt + ". "
            }
            if (cell.x == board.bx - 1) txt += "\n"
        }
        txt += "\n"
        txt += 'history:{\n "type": "pzpr",\n "version": 0.4\n}'
        $("#pzpr").val(txt)
    }

    static download() {
        //ファイルを作ってダウンロードします。
        var txt = String($("textarea").val())
        var downLoadLink = document.createElement("a")
        downLoadLink.download = "toichika.txt"
        downLoadLink.href = URL.createObjectURL(new Blob([txt], { type: "text.plain" }))
        downLoadLink.dataset.downloadurl = [
            "text/plain",
            downLoadLink.download,
            downLoadLink.href,
        ].join(":")
        downLoadLink.click()
    }
}

Array.prototype.unique = function () {
    return this.filter((c, i) => this.indexOf(c) == i)
}

Array.prototype.remove = function (x) {
    if (this.includes(x)) {
        let k = this.indexOf(x)
        return [...this.slice(0, k), ...this.slice(k + 1)]
    }
    return this
}

function find_matching(graph, matching?, result?) {
    if (!matching) {
        matching = []
        matching.length = graph.length
    }
    result = result || []

    let target:number | null = null

    for (let i = 0; i < graph.length; i++) {
        if (graph[i] === null || graph[i] === undefined) {
            continue
        }
        if (graph[i].length >= 1) {
            target = i
            if (graph[i].length == 1) break
        }
        if (graph[i].length == 0) {
            return result
        }
    }

    if (target === null) {
        result.push(matching)
        return result
    }

    for (let no of graph[target]) {
        let graph2 = JSON.parse(JSON.stringify(graph))
        let matching2 = JSON.parse(JSON.stringify(matching))

        for (let i = 0; i < graph2.length; i++) {
            if (graph2[i] === null) continue
            graph2[i] = graph2[i].remove(no)
            graph2[i] = graph2[i].remove(target)
            if (i == no || i == target) graph2[i] = null
        }
        matching2[no] = target
        matching2[target] = no
        result = find_matching(graph2, matching2, result)
    }
    return result
}

function clr() {
    $("#url").val("")
    $("#border").val("").focus()
}

function changeInput() {
    $("#url").toggle()
    $("#border").toggle()
    mode = mode == "url" ? "border" : "url"
}

function basicsolve() {
    var ista = 1
    var isol = 1
    var isol2 = 1
    while (isol2) {
        isol = 1
        while (isol) {
            ista = 1
            while (ista) {
                ista = checkTipOfAllow()
            }
            isol = checkOneCellLeftRoom()
        }
        if (board.pendingroom().length == 0) break
        checkAllCell()
        isol2 = checkOneCellLeftRoom()
    }
}

function paird(d) {
    let pairs = { u: "d", d: "u", l: "r", r: "l" }
    return pairs[d]
}

function checkCorridor() {
    //未確定の部屋のセルを全探索して、全てのセルが1方向しか向けないとき、その部屋の向きを確定します。
    //名前変えなきゃね
    var cnt = 0
    for (let room of board.rooms) {
        if (room.isfill || room.d) continue
        let rs:Cell[] = []
        for (let cell of room.pendingCells()) {
            rs.push(cell.researchAll())
        }
        if (rs.length == 0) {
            continue
        }
        if (rs.every((r) => r.isonly && r.onlyd == rs[0].onlyd)) {
            room.setDirection(rs[0].onlyd)
            cnt++
            board.log.adddetail("\t" + room.no + "番の部屋は" + room.d + "向き(全調査)", room.no)
        }
    }
    checkTipOfCorridor()
    return cnt
}

function checkRoomPair() {
    //未確定の部屋のセルを全探索して、相方候補になる部屋が定まるとき、それを確定します。
    let cnt = 0
    for (let room of board.rooms) {
        if (room.isfill || room.haspair()) continue
        let ds = room.d ? [room.d] : ["u", "d", "l", "r"]
        let rs = new Cells()
        for (let d of ds) {
            for (let cell of room.pendingCells()) {
                let r = cell.hunt(d)
                rs.concat(r.options)
                if (r.hit == "pair") rs.push(r.pairallow)
            }
        }

        if (rs.isSameRoom()) {
            let cell = rs.getcell(0)
            room.marry(cell.room.no)
            if (room.d && !cell.room.d) {
                cell.room.setDirection(paird(room.d))
            }
            cnt++
        }
    }
    return cnt
}

function pickalloption() {
    let cnt = 0
    board.log.adddetail("ペアになりうる部屋をごにょごにょします(難しい処理)")
    let option:number[][] = []
    for (let room of board.rooms) {
        if (room.haspair()) continue
        let rs
        if (room.isfill) {
            let cell = board.getcell(room.allowx, room.allowy)
            let r = cell.hunt(cell.content)
            rs = r.options
            if (r.hit == "pair" && r.pairallow.room.canMarry(room.no)) rs.push(r.pairallow)
        } else {
            let ds = room.d ? [room.d] : ["u", "d", "l", "r"]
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
        option[room.no] = rs.cells.map((c) => c.room.no).unique()
    }
    for (let i = 0; i < option.length; i++) {
        let opt = option[i]
        if (!opt) continue
        option[i] = opt.filter((o) => option[o].includes(i))
    }
    if (option.filter((o) => o).length < 12) {
        let matchings = find_matching(option)
        for (let i = 0; i < option.length; i++) {
            let opt = matchings.map((m) => m[i]).unique()
            let n = opt[0]
            if (n === null || n === undefined) continue
            if (opt.length == 1) {
                if (i < n) {
                    board.log.adddetail("\t" + i + "番と" + n + "番はペア", i, n)
                }
                board.getroom(i).marry(n)
                cnt++
            }
            board.getroom(i).pairopt = opt
        }
    } else {
        board.log.add("部屋数が多かったのでやめました。")
    }

    return cnt
}

function solve() {
    IO.decode()
    board.log.add("解析開始")
    var a = 1,
        b = 1
    while (b) {
        a = 1
        while (a) {
            basicsolve()
            if (board.pendingroom().length == 0) break
            a = checkCorridor() + checkRoomPair()
        }
        if (board.pendingroom().length == 0) break
        b = pickalloption()
    }

    board.log.add("終了")
    refreshBoard()

    $("#log div").click(function () {
        let step = $(this).data("step")
        let rooms = $(this).data("roomno")

        $("#log div").removeClass("highlight1")
        $(this).addClass("highlight1")

        if (rooms != "") {
            rooms = rooms.split(",").map((x) => +x)
        } else {
            rooms = []
        }
        refreshBoard(step, rooms)
    })

    IO.encodepzpr()
}

function checkTipOfAllow() {
    //ペアのいない矢印の先を探索します。
    let target,
        cnt = 0
    let pairs = { u: "d", d: "u", l: "r", r: "l" }

    for (let allow of board.allow()) {
        if (allow.haspair) continue

        let d = allow.content
        let result = allow.hunt(d)
        let pd = pairs[d]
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
                board.log.adddetail(
                    "\t" + allow.pos() + "と" + pair.pos() + "はペア(間に未確定マスがない)"
                )
                cnt++
            } else if (pendings.isSameRoom()) {
                allow.marry(pair)
                pendings.blank()
                board.log.adddetail(
                    "\t" + allow.pos() + "と" + pair.pos() + "はペア(間の未確定マスが1部屋)"
                )
                cnt++
            } else if (isCorridor) {
                opttop.room.setDirection(pd)
                board.log.adddetail(
                    "\t" +
                        opttop.room.no +
                        "番の部屋は" +
                        allow.pos() +
                        "とペア、" +
                        pd +
                        "向き(廊下)",
                    opttop.room.no
                )
                cnt++
            }
        } else {
            if (options.length == 1) {
                allow.marry(opttop)
                opttop.allow(pd)
                board.log.add(
                    "\t" + opttop.pos() + "が" + pd + "に確定(" + allow.pos() + "の唯一の相方候補)"
                )
                cnt++
            } else if (options.isSameRoom() && !opttop.room.d) {
                for (let cell of opttop.room) {
                    if (!options.includes(cell) && cell.isPending()) {
                        cell.blank()
                    }
                }
                opttop.room.setDirection(pd)
                board.log.adddetail(
                    "\t" + opttop.room.no + "番の部屋は" + allow.pos() + "とペア、" + pd + "向き",
                    opttop.room.no
                )
                cnt++
            } else if (blanks.length > 0) {
                board.log.adddetail("\t矢印の先の白マスを" + blanks.length + "個確定")
                cnt++
            } else if (isCorridor) {
                opttop.room.setDirection(pd)
                board.log.adddetail(
                    "\t" +
                        opttop.room.no +
                        "番の部屋は" +
                        allow.pos() +
                        "とペア、" +
                        pd +
                        "向き(廊下)",
                    opttop.room.no
                )
            }
        }
    }
    return cnt
}

function checkTipOfCorridor() {
    let cnt = 0
    let pairs = { u: "d", d: "u", l: "r", r: "l" }

    for (let allow of board.corridorCells()) {
        let d = allow.room.d
        let result = allow.hunt(d)
        let pd = pairs[d]
        let options = result.options
        let pendings = result.pendings
        let isCorridor = result.isCorridor
        let blanks = result.blanks
        let pair = result.pairallow
        let opttop = result.opttop

        result.blanks2.blank()

        if (result.hit == "pair") {
            if (isCorridor) {
                opttop.room.setDirection(pd)
                allow.room.marry(opttop.room.no)
                board.log.adddetail(
                    "\t" +
                        opttop.room.no +
                        "番の部屋は" +
                        allow.room.no +
                        "とペア、" +
                        pd +
                        "向き(廊下)",
                    opttop.room.no,
                    allow.room.no
                )
                cnt++
            }
        } else {
            if (options.length == 1) {
                opttop.allow(pd)
                board.log.add(
                    "\t" +
                        opttop.pos() +
                        "が" +
                        pd +
                        "に確定(" +
                        allow.room.no +
                        "番の部屋の唯一の相方候補)",
                    allow.room.no
                )
                cnt++
            } else if (options.isSameRoom() && !opttop.room.d) {
                for (let cell of opttop.room) {
                    if (!options.includes(cell) && cell.isPending()) {
                        cell.blank()
                    }
                }
                opttop.room.setDirection(pd)
                allow.room.marry(opttop.room.no)
                board.log.adddetail(
                    "\t" + opttop.room.no + "番の部屋は" + allow.room.no + "とペア、" + pd + "向き",
                    opttop.room.no,
                    allow.room.no
                )
                cnt++
            } else if (result.blanks2.length > 0) {
                board.log.adddetail("\t廊下の先の白マスを" + result.blanks2.length + "個確定")
                cnt++
            } else if (isCorridor) {
                opttop.room.setDirection(pd)
                allow.room.marry(opttop.room.no)
                board.log.adddetail(
                    "\t" +
                        opttop.room.no +
                        "番の部屋は" +
                        allow.room.no +
                        "とペア、" +
                        pd +
                        "向き(廊下)",
                    opttop.room.no,
                    allow.room.no
                )
            }
        }
    }
    return cnt
}

function checkOneCellLeftRoom() {
    let cnt = 0
    for (let room of board.rooms) {
        let pendingCells = room.getPendingCells()
        if (pendingCells.length == 1) {
            let cell = pendingCells[0]
            let result = cell.researchAll()
            if (room.d) {
                cell.allow(room.d)
                board.log.add("\t" + cell.pos() + "が" + room.d + "に確定(未確定マス1、部屋)")
                cnt++
            } else if (result.ismust) {
                cell.allow(result.mustd)
                board.log.add(
                    "\t" +
                        cell.pos() +
                        "が" +
                        result.mustd +
                        "に確定(未確定マス1、このマスを指す矢印あり)"
                )
                cnt++
            } else if (result.isone) {
                cell.allow(result.oned)
                board.log.add(
                    "\t" +
                        cell.pos() +
                        "が" +
                        result.oned +
                        "に確定(未確定マス1、この方向にしか入らない)"
                )
                cnt++
            }
        }
    }
    return cnt
}

function checkAllCell() {
    let cnt = 0

    for (let cell of board) {
        if (!cell.isPending()) continue

        let result = cell.researchAll()
        if (result.isblank) {
            cell.blank()
            cnt++
        }
        if (result.ismust) {
            cell.setdopt(result.mustd)
        }
    }
    if (cnt) {
        board.log.add("\t全探索により" + cnt + "マスの白マスを確定")
    }
}

function makeBoard() {
    var char = { u: "↑", d: "↓", l: "←", r: "→", b: "・", p: "" }
    $("#board").empty()
    var table = $("<table>")
    for (let i = -1; i < board.by; i++) {
        var tr = $("<tr></tr>")
        for (let j = -1; j < board.bx; j++) {
            var td = $("<td></td>")
            if (i < 0) {
                if (j >= 0) {
                    td.text(j)
                    td.addClass("bb")
                }
            } else {
                if (j < 0) {
                    td.text(i)
                    td.addClass("br")
                } else {
                    let cell = board.getcell(j, i)
                    td.text(char[cell.content])
                    if (cell.isq) td.addClass("q")
                    if (cell.br) td.addClass("br")
                    if (cell.bb) td.addClass("bb")
                    td.attr("id", "td_" + j + "_" + i)
                }
            }
            td.appendTo(tr)
        }
        tr.appendTo(table)
    }
    table.appendTo($("#board"))
    var ta = $("<textarea></textarea>").attr("id", "debug").appendTo($("#board"))
}

function dispRoomno() {
    $("td").removeClass("fill tmp")
    $("td[id]").each(function (i, e) {
        let x = +$(this).attr("id")!.split("_")[1]
        let y = +$(this).attr("id")!.split("_")[2]
        let cell = board.getcell(x, y)

        $(e).text(cell.room.no)
    })
}

function refreshBoard(step?, rooms?) {
    if (step === undefined) step = board.log.step
    rooms = rooms || []
    var char = { u: "↑", d: "↓", l: "←", r: "→", b: "・", p: "" }
    $("td").removeClass("fill tmp")
    $("td[id]").each(function (i, e) {
        let x = +$(this).attr("id")!.split("_")[1]
        let y = +$(this).attr("id")!.split("_")[2]
        let cell = board.getcell(x, y)

        if (step >= cell.step) {
            $(e).text(char[cell.content])
            if (step >= cell.allowstep) {
                $(e).addClass("fill")
            }
        } else if (step >= cell.substep) {
            $(e).text(char[cell.room.d])
            $(e).addClass("tmp")
        } else {
            $(e).text(" ")
        }

        $(e).toggleClass("highlight3", rooms.includes(cell.room.no))
        $(e).toggleClass("highlight1", cell.step == step)
        $(e).toggleClass("highlight2", cell.pairstep == step)
    })
}

$(function () {
    $("#solve").click(function () {
        solve()
    })
    $("#clr").click(() => clr())
    $("#changeInput").click(() => changeInput())
    $("#manual_menu").click(function () {
        $("#manual").toggle()
    })
    $(window).keydown(function (e) {
        if (e.keyCode == 38) {
            var selected = $("div.highlight1")
            if (selected.length) {
                selected.prev().click()
            } else {
                $("#log div:first").click()
            }
            return false
        } else if (e.keyCode == 40) {
            var selected = $("div.highlight1")
            if (selected.length) {
                selected.next().click()
            } else {
                $("#log div:first").click()
            }
            return false
        }
    })
})
