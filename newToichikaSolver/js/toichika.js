"use strict"
// Object.defineProperty(exports, "__esModule", { value: true });
// exports.Solver = void 0;
let solver
const direction_1 = require("./direction")
const cellcontent_1 = require("./cellcontent")
Array.prototype.unique = function () {
    return this.filter((c, i) => this.indexOf(c) == i)
}
class Board {
    constructor(bx, by, iseco) {
        this.bx = bx
        this.by = by
        this.iseco = iseco || false
        this.list = []
        for (let x = 0; x < bx; x++) {
            let ar = []
            for (let y = 0; y < by; y++) {
                ar.push(new Cell(x, y, this))
            }
            this.list.push(ar)
        }
        this.rooms = []
    }
    setup() {
        this.makeroom()
        this.detect()
        if (this.iseco) return false
        this.disp()
        this.refresh()
    }
    get isfilled() {
        return this.pendingroom().length == 0
    }
    get hasBlankRoom() {
        return this.rooms.some((r) => r.isAllBlank)
    }
    get roomlength() {
        return this.rooms.length
    }
    getroom(no) {
        return this.rooms[no]
    }
    getcell(x, y) {
        return this.list[x][y]
    }
    searchCell(x, y) {
        if (this.isValidPos(x, y)) {
            return this.list[x][y]
        } else {
            return null
        }
    }
    isValidPos(x, y) {
        return x >= 0 && x < this.bx && y >= 0 && y < this.by
    }
    getCellForNum(n, xmax) {
        xmax = xmax || this.bx
        let y = Math.floor(n / xmax)
        let x = n % xmax
        return this.getcell(x, y)
    }
    allow() {
        return this.list.flat().filter((c) => c.isAllow || c.hasVirtualAllow)
    }
    inverted() {
        let ar = []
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
    *[Symbol.iterator]() {
        let ar = []
        for (let l of this.list) {
            ar = ar.concat(l)
        }
        yield* ar
    }
    disp() {
        $("#board").empty()
        var table = $("<table>")
        for (let i = -1; i < this.by; i++) {
            var tr = $("<tr></tr>")
            for (let j = -1; j < this.bx; j++) {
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
                        let cell = this.getcell(j, i)
                        td.text(cell.content.text)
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
        $("<textarea></textarea>").attr("id", "debug").appendTo($("#board"))
    }
    refresh() {
        $("td").removeClass("fill tmp")
        let board = this
        $("td[id]").each(function (i, e) {
            let [hoge, x, y] = $(this).attr("id").split("_")
            let cell = board.getcell(+x, +y)
            $(e).text(cell.content.text)
            if (cell.isPending) {
                for (let d of direction_1.dirList) {
                    if (cell.option[d.name]) {
                        $("<div></div>").addClass(`opt_${d.name}`).text(d.text).appendTo($(e))
                    }
                }
            }
        })
    }
    cutx(x, ymin, ymax) {
        return new Cells(this.list[x].slice(ymin, ymax + 1))
    }
    cuty(y, xmin, xmax) {
        return new Cells(this.list.map((r) => r[y]).slice(xmin, xmax + 1))
    }
}
class Cell {
    constructor(x, y, parent) {
        this.x = x
        this.y = y
        this.content = cellcontent_1.P
        this.reserveChecked = false
        this.br = false
        this.bb = false
        this.roomno = 999
        this.isq = false
        this.haspair = false
        this.parent = parent
        this.virtualAllow = cellcontent_1.B
        this.option = {
            l: true,
            r: true,
            u: true,
            d: true,
        }
    }
    setRightBorder(v) {
        if (v == "1") {
            this.br = true
        }
    }
    setBottomBorder(v) {
        if (v == "1") {
            this.bb = true
        }
    }
    /**
     * セルが部屋に入っているかどうかを返します。
     */
    get isInRoom() {
        return this.roomno != 999
    }
    toString() {
        return this.pos()
    }
    /**
     * リサーチ結果を元に、矢印が入りうる方向を更新します。
     * @param result
     * @returns 進展があったかどうか。
     */
    updateOption(result) {
        if (result.not.includes(direction_1.DU)) this.option.u = false
        if (result.not.includes(direction_1.DD)) this.option.d = false
        if (result.not.includes(direction_1.DL)) this.option.l = false
        if (result.not.includes(direction_1.DR)) this.option.r = false
        return this.checkBlank()
    }
    /**
     * マスに矢印が入れるかどうかを調べ、入れないなら空白に確定します。
     * @returns
     */
    checkBlank() {
        if (this.isBlank) return 0
        if (Object.values(this.option).every((o) => !o)) {
            this.putBlank()
            return 1
        }
        return 0
    }
    /**
     * 矢印の入りうる方向を制限します。
     * @param d
     */
    limitDir(d) {
        for (let d2 of direction_1.dirStrList) {
            if (d.name == d2) continue
            this.option[d2] = false
        }
        this.checkBlank()
    }
    /**
     * 自身の部屋と与えられたセルの部屋を隣接に設定します。
     * @param cell
     */
    addNeighbor(cell) {
        this.room.addNeighbor(cell.room)
        cell.room.addNeighbor(this.room)
    }
    /**
     * セルを空白に確定します。
     * @returns
     */
    putBlank() {
        let p = this.isBlank ? 0 : 1
        this.content = cellcontent_1.B
        this.virtualAllow = cellcontent_1.B
        return p
    }
    /**
     * セルに矢印を置きます。
     * @param d
     */
    putAllow(d) {
        this.content = cellcontent_1.AllowByDirection[d.name]
        this.virtualAllow = cellcontent_1.B
        this.room.allow = this
        this.room.fillBlank()
    }
    get hasVirtualAllow() {
        return !this.virtualAllow.is(cellcontent_1.B)
    }
    setVirtualAllow(d) {
        this.virtualAllow = cellcontent_1.AllowByDirection[d.name]
    }
    get room() {
        return this.parent.rooms[this.roomno]
    }
    getTarget(d) {
        let board = this.parent
        let x = this.x
        let y = this.y
        switch (d.name) {
            case "u":
                return board.list[x].slice(0, y).reverse()
            case "d":
                return board.list[x].slice(y + 1)
            case "l":
                return board.list
                    .map((b) => b[y])
                    .slice(0, x)
                    .reverse()
            case "r":
                return board.list.map((b) => b[y]).slice(x + 1)
            default:
                return []
        }
    }
    get isPending() {
        return !this.content.isFilled
    }
    get isAllow() {
        return this.content.isAllow
    }
    get isLeftover() {
        return this.room.cells.filter((c) => c !== this).every((c) => c.isBlank)
    }
    get isBlank() {
        return this.content === cellcontent_1.B
    }
    left() {
        return this.parent.searchCell(this.x - 1, this.y)
    }
    top() {
        return this.parent.searchCell(this.x, this.y - 1)
    }
    right() {
        return this.parent.searchCell(this.x + 1, this.y)
    }
    bottom() {
        return this.parent.searchCell(this.x, this.y + 1)
    }
    neighborCells() {
        return [this.top(), this.bottom(), this.left(), this.right()].filter((c) => c !== null)
    }
    marry(cell) {
        if (!this.isAllow) return false
        this.haspair = true
        cell.haspair = true
        this.room.marry(cell.room)
    }
    pos() {
        return `R${this.x}C${this.y}`
    }
    isNeighbor(cell) {
        return this.room.isNeighbor(cell.room)
    }
    canBeOption(cell, d) {
        return (
            cell.isPending &&
            !this.isNeighbor(cell) &&
            !cell.isReserved(d) &&
            cell.room.canOption(this.room)
        )
    }
    hunt(d, debug = false) {
        let target = this.getTarget(d)
        let pd = d.pairDirection()
        //blanks: 矢印から調べる場合の確定白マス
        //options: 矢印の先にある、相方候補になるマス
        //pendings: 矢印の先の、中身が決まっていないマス
        let result = {
            blanks: new Cells(),
            hit: "wall",
            pairallow: new Cell(0, 0, this.parent),
            options: new Cells(),
            limiteds: new Cells(),
        }
        let nowroomno = this.roomno
        let iscont = true
        let islimit = false
        //checkのほう
        for (let cell of target) {
            if (debug) console.log(`hunt:${cell}`)
            let canOption = this.canBeOption(cell, pd)
            if (cell.isAllow) {
                //矢印にぶつかったら
                if (cell.content.isPair(d)) {
                    result.hit = "pair"
                    result.pairallow = cell
                }
                break
            }
            if (cell.roomno != nowroomno) {
                //境界線をまたいだら
                nowroomno = cell.roomno
                islimit = false
            }
            if (iscont && !canOption) {
                result.blanks.push(cell)
            } else {
                if (iscont) {
                    islimit = true
                    iscont = false
                }
                if (!cell.isPending) continue
                if (islimit) result.limiteds.push(cell)
                if (canOption) result.options.push(cell)
            }
        }
        return result
    }
    research(d, debug) {
        let target = this.getTarget(d)
        let pd = d.pairDirection()
        let axis = d.axis
        let hit = "wall",
            options = new Cells(),
            pendings = new Cells(),
            corridorFlg = false
        let nowroomno = this.roomno
        let iscont = true
        for (let cell of target) {
            if (cell.roomno != nowroomno) {
                nowroomno = cell.roomno
                if (corridorFlg) break
            }
            if (cell.isAllow) {
                // 矢印があったら終わり
                if (cell.content.isPair(d) && !this.isNeighbor(cell)) {
                    hit = "pair"
                }
                break
            }
            if (cell.isPending && cell.room.isLongAllow(pd)) {
                //矢印相当の部屋があってもおわり
                hit = "pair"
                break
            }
            if (this.room.no != cell.room.no && cell.room.isCorridor(cell, axis)) {
                // 廊下の部屋があったら、そこまで
                if (debug) console.log(cell)
                corridorFlg = true
            }
            if (cell.isPending) {
                pendings.push(cell)
            }
            if (!iscont || this.canBeOption(cell, pd)) {
                iscont = false
                if (cell.isPending) options.push(cell)
            }
        }
        if (debug) console.log(hit, pendings, options)
        if (hit == "pair") {
            return pendings.length ? "able" : "must"
        } else {
            return options.length ? "able" : "not"
        }
    }
    researchAll() {
        let result = {
            must: [],
            able: [],
            not: [],
        }
        for (let d of direction_1.dirList) {
            let r = this.research(d)
            result[r].push(d)
        }
        return result
    }
    isReserved(d) {
        return !this.option[d.name]
    }
    isOneDir(d) {
        let result = true
        for (let d2 of direction_1.dirList) {
            if (d2 === d) result = result && this.option[d2.name]
            else result = result && !this.option[d2.name]
        }
        return result
    }
}
class Cells {
    constructor(array) {
        this.cells = array || []
    }
    get length() {
        return this.cells.length
    }
    push(cell) {
        this.cells.push(cell)
    }
    isAllOneDir(d) {
        return this.cells.every((c) => c.isOneDir(d))
    }
    isSameRoom() {
        if (!this.length) return false
        return this.cells.every((c) => c.roomno == this.cells[0].roomno)
    }
    includes(cell) {
        return this.cells.some((c) => c === cell)
    }
    concat(cells) {
        this.cells = this.cells.concat(cells.cells)
    }
    top() {
        return this.cells[0]
    }
    canOption(cell, d) {
        return this.cells.some((c) => cell.canBeOption(c, d))
    }
    getcell(no) {
        return this.cells[no]
    }
    putBlank() {
        let p = 0
        for (let cell of this.cells) {
            p += cell.putBlank()
        }
        return p
    }
    unique() {
        this.cells = Array.from(new Set(this.cells))
    }
    limitDir(d) {
        this.cells.forEach((c) => c.limitDir(d))
    }
    *[Symbol.iterator]() {
        yield* this.cells
    }
}
class Room {
    constructor(no, parent) {
        this.no = no
        this.cells = []
        this.neighbor = new Set([no])
        this.allow = null
        this.parent = parent
        this.pairroomno = null
    }
    toString() {
        return String(this.no) + "番の部屋"
    }
    get isfill() {
        return this.allow !== null
    }
    get isAllBlank() {
        return this.cells.every((c) => c.isBlank)
    }
    get haspair() {
        return this.pairroomno !== null
    }
    canOption(room) {
        return !this.haspair || this.pairroomno == room.no
    }
    marry(room) {
        this.pairroomno = room.no
        room.pairroomno = this.no
    }
    addcell(cell) {
        this.cells.push(cell)
        cell.roomno = this.no
    }
    addNeighbor(room) {
        this.neighbor.add(room.no)
    }
    getcell(no) {
        return this.cells[no]
    }
    getPendingCells() {
        return this.cells.filter((c) => c.isPending)
    }
    isAllOneDir(d) {
        let ps = new Cells(this.getPendingCells())
        return ps.isAllOneDir(d)
    }
    fillBlank(exclusion) {
        exclusion = exclusion || new Cells()
        for (let cell of this.cells) {
            if (exclusion.includes(cell)) continue
            if (cell.isPending) cell.putBlank()
        }
    }
    isNeighbor(room) {
        return this.neighbor.has(room.no)
    }
    isCorridor(cell, axis) {
        let pending = this.getPendingCells()
        if (pending.length == 0) return false
        if (!pending.includes(cell)) return false
        let xs = pending.map((c) => c.x).unique()
        let ys = pending.map((c) => c.y).unique()
        switch (axis) {
            case "x":
                return (
                    xs.length == 1 &&
                    xs[0] == cell.x &&
                    this.parent.cutx(xs[0], Math.min(...ys), Math.max(...ys)).isSameRoom()
                )
            case "y":
                return (
                    ys.length == 1 &&
                    ys[0] == cell.y &&
                    this.parent.cuty(ys[0], Math.min(...xs), Math.max(...xs)).isSameRoom()
                )
            default:
                return false
        }
    }
    getEdgeCell(d) {
        switch (d.name) {
            case "u":
                return this.getPendingCells().sort((a, b) => a.y - b.y)[0]
            case "d":
                return this.getPendingCells().sort((a, b) => b.y - a.y)[0]
            case "l":
                return this.getPendingCells().sort((a, b) => a.x - b.x)[0]
            case "r":
                return this.getPendingCells().sort((a, b) => b.x - a.x)[0]
            default:
                return this.cells[0]
        }
    }
    get hasVirtualAllow() {
        return this.cells.some((c) => c.hasVirtualAllow)
    }
    isLongAllow(d) {
        let pending = this.getPendingCells()
        return this.isCorridor(pending[0], d.axis) && this.isAllOneDir(d)
    }
    checkLongAllow() {
        for (let d of direction_1.dirList) {
            if (this.isLongAllow(d)) {
                let edgecell = this.getEdgeCell(d)
                edgecell.setVirtualAllow(d)
                return 1
            }
        }
        return 0
    }
    explore(...cells) {
        let target = new Cells()
        for (let cell of cells) {
            this.addcell(cell)
            let [t, b, l, r] = cell.neighborCells()
            if (!r.isInRoom && !cell.br) {
                target.push(r)
            }
            if (!b.isInRoom && !cell.bb) {
                target.push(b)
            }
            if (!t.isInRoom && !t.bb) {
                target.push(t)
            }
            if (!l.isInRoom && !l.br) {
                target.push(l)
            }
        }
        target.unique()
        if (target.length) this.explore(...target)
    }
    pendingCells() {
        return new Cells(this.cells.filter((c) => c.isPending))
    }
    searchPairOptions() {
        let opts = []
        for (let cell of this.cells) {
            if (!cell.isPending) continue
            for (let d of direction_1.dirList) {
                if (!cell.option[d.name]) continue
                let r = cell.hunt(d)
                if (r.hit == "pair") return []
                for (let opt of r.options) {
                    opts.push({
                        cell: opt,
                        dir: d.pairDirection(),
                    })
                }
            }
        }
        return opts
    }
    limitDir(opts) {
        for (let cell of this.cells) {
            for (let d of direction_1.dirList) {
                if (!opts.some((o) => cell === o.cell && d === o.dir)) {
                    cell.option[d.name] = false
                }
            }
            cell.checkBlank()
        }
    }
    *[Symbol.iterator]() {
        yield* this.cells
    }
}
class IO {
    constructor(mode) {
        this.mode = mode
    }
    decode() {
        if (this.mode == "url") {
            return this.decodeURL()
        } else {
            return this.decodeBorder()
        }
    }
    decodeURL(url) {
        let iseco = !!url
        url = url || String($("#url").val())
        if (!iseco) $("#log").empty()
        var para = String(url).split("/")
        let bx = +para[para.length - 3]
        let by = +para[para.length - 2]
        var btext = para[para.length - 1]
        let board = new Board(bx, by, iseco)
        let vbtextlength = Math.ceil(((bx - 1) * by) / 5)
        let vbtext = btext
            .slice(0, vbtextlength)
            .split("")
            .map((c) => toBinary(c))
            .join("")
        for (let n = 0; n < vbtextlength; n++) {
            let x = n % (bx - 1)
            let y = Math.floor(n / (bx - 1))
            if (y >= by) {
                break
            }
            board.getCellForNum(x, y).setRightBorder(vbtext[n])
        }
        btext = btext.slice(vbtextlength)
        let wbtextlength = Math.ceil((bx * (by - 1)) / 5)
        let wbtext = btext
            .slice(0, wbtextlength)
            .split("")
            .map((c) => toBinary(c))
            .join("")
        for (let n = 0; n < vbtextlength; n++) {
            let x = n % bx
            let y = Math.floor(n / bx)
            if (y >= by - 1) {
                break
            }
            board.getCellForNum(x, y).setBottomBorder(wbtext[n])
        }
        btext = btext.slice(wbtextlength)
        board.makeroom()
        var c = 0
        for (let i = 0; i < btext.length; i++) {
            var n = parseInt(btext[i], 36)
            if (n <= 4) {
                let cell = board.getCellForNum(c)
                let d = [direction_1.DU, direction_1.DD, direction_1.DL, direction_1.DR][n - 1]
                cell.putAllow(d)
                cell.isq = true
                c++
            } else {
                c = c + (n - 4)
            }
        }
        return board
    }
    decodeBorder() {
        $("#log").empty()
        var border = String($("#border").val()).trim().split("\n")
        let by = (border.length - 1) / 2
        let bx = (border[0].length - 1) / 2
        let board = new Board(bx, by)
        for (let cell of board) {
            let y = cell.y
            let x = cell.x
            cell.br = border[y * 2 + 1][x * 2 + 2] != "　"
            cell.bb = border[y * 2 + 2][x * 2 + 1] != "　"
        }
        return board
    }
    static encodepzpr(board) {
        var txt = ""
        txt =
            txt + "pzprv3\ntoichika\n" + board.by + "\n" + board.bx + "\n" + board.roomlength + "\n"
        for (let cell of board.inverted()) {
            txt = txt + cell.roomno + " "
            if (cell.x == board.bx - 1) txt += "\n"
        }
        for (let cell of board.inverted()) {
            if (cell.isq) {
                txt = txt + cell.content.pzpr
            } else {
                txt = txt + ". "
            }
            if (cell.x == board.bx - 1) txt += "\n"
        }
        for (let cell of board.inverted()) {
            if (!cell.isq) {
                txt = txt + cell.content.pzpr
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
class Solver {
    constructor(url) {
        this.board = new Board(1, 1)
        this.mode = "url"
        this.encoder = new IO("url")
        this.url = url || ""
    }
    setup() {
        this.board = this.encoder.decode()
        this.board.setup()
    }
    testSolve() {
        this.board = this.encoder.decodeURL(this.url)
        this.board.setup()
        this.basicsolve(20)
        if (this.board.hasBlankRoom) return "failed"
        if (this.board.isfilled) return "success"
        return "imcomplete"
    }
    analysis() {
        this.setup()
        this.solve()
        let _this = this
        $("#log div").click(function () {
            _this.board.refresh()
        })
        IO.encodepzpr(this.board)
    }
    solve(n) {
        n = n || 20
        this.basicsolve(n)
        this.board.refresh()
    }
    basicsolve(num) {
        var a = 1,
            c = 1,
            n = 0,
            m = 0
        while (c && n < num) {
            m = 0
            do {
                a = this.checkTipOfAllow()
                m++
            } while (a && m < 10)
            if (this.board.isfilled) break
            c = this.checkAllCell()
            c += this.checkRoom()
            c += this.checkLongAllow()
            n++
        }
    }
    checkLongAllow() {
        let cnt = 0
        for (let room of this.board.rooms) {
            if (room.isfill) continue
            if (room.hasVirtualAllow) continue
            cnt += room.checkLongAllow()
        }
        return cnt
    }
    checkRoom() {
        let cnt = 0
        for (let room of this.board.rooms) {
            if (room.isfill || room.haspair) continue
            let opts = room.searchPairOptions()
            let cells = new Cells(opts.map((o) => o.cell))
            if (!cells.isSameRoom() || !cells.length) continue
            let pairroom = cells.top().room
            pairroom.limitDir(opts)
            room.marry(pairroom)
            cnt++
        }
        return cnt
    }
    /**
     * ペアのいない矢印の先を探索します
     * @returns
     */
    checkTipOfAllow() {
        //ペアのいない矢印の先を探索します。
        let board = this.board
        let cnt = 0
        let isdebug = false
        for (let allow of board.allow()) {
            if (allow.haspair) continue
            let d = allow.hasVirtualAllow ? allow.virtualAllow : allow.content
            let result = allow.hunt(d.direction, isdebug)
            let pd = d.direction.pairDirection()
            let options = result.options
            let blanks = result.blanks
            let pair = result.pairallow
            let opttop = result.options.top()
            let blanknum = blanks.putBlank()
            if (result.hit == "pair") {
                if (options.length == 0) {
                    allow.marry(pair)
                    cnt++
                }
            } else {
                result.limiteds.limitDir(pd)
                if (options.length == 1) {
                    allow.marry(opttop)
                    opttop.putAllow(pd)
                    cnt++
                } else if (options.isSameRoom() && !allow.reserveChecked) {
                    options.limitDir(pd)
                    opttop.room.fillBlank(options)
                    allow.reserveChecked = true
                    cnt++
                } else if (blanknum) {
                    cnt++
                }
            }
        }
        return cnt
    }
    checkAllCell() {
        let cnt = 0
        for (let cell of this.board) {
            if (!cell.isPending) continue
            let result = cell.researchAll()
            cnt += cell.updateOption(result)
            let ismust = result.must.length > 0
            let isone = result.able.length == 1 && !ismust
            if (!cell.isLeftover) continue
            if (ismust) {
                let d = result.must[0]
                cell.putAllow(d)
                cnt++
            }
            if (isone) {
                let d = result.able[0]
                cell.putAllow(d)
                cnt++
            }
        }
        return cnt
    }
    changeInput() {
        $("#url").toggle()
        $("#border").toggle()
        this.mode = this.mode == "url" ? "border" : "url"
        this.encoder.mode = this.encoder.mode == "url" ? "border" : "url"
    }
}
exports.Solver = Solver
function clr() {
    $("#url").val("")
    $("#border").val("").focus()
}
function dispRoomno() {
    $("td").removeClass("fill tmp")
    $("td[id]").each(function (i, e) {
        let x = +$(this).attr("id").split("_")[1]
        let y = +$(this).attr("id").split("_")[2]
        let cell = solver.board.getcell(x, y)
        $(e).text(cell.roomno)
    })
}
function toBinary(char) {
    let bin = parseInt(char, 32).toString(2)
    return ("00000" + bin).slice(-5)
}
$(function () {
    solver = new Solver()
    $("#solve").click(function () {
        solver.analysis()
    })
    $("#clr").click(() => clr())
    $("#changeInput").click(() => solver.changeInput())
    $("#manual_menu").click(function () {
        $("#manual").toggle()
    })
})
//# sourceMappingURL=toichika.js.map
