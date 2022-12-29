import {dir} from "./direction"
import {Board} from "./toichika"

class IO {

    static decodeURL(url: string) {
        var para = String(url).split("/")
        let bx = +para[para.length - 3]
        let by = +para[para.length - 2]
        var btext = para[para.length - 1]

        let board = new Board(bx, by)

        let vbtextlength = Math.ceil(((bx - 1) * by) / 5)
        for (let i = 0; i < vbtextlength; i++) {
            var isb = parseInt(btext[i], 32).toString(2)
            isb = ("00000" + isb).slice(-5)

            for (let j = 0; j < 5; j++) {
                if (i * 5 + j >= (bx - 1) * by) break
                board.getCellForNum(i * 5 + j, bx - 1).br = !!(+isb[j])
            }
        }

        btext = btext.slice(vbtextlength)

        let wbtextlength = Math.ceil((bx * (by - 1)) / 5)
        for (let i = 0; i < wbtextlength; i++) {
            var isb = parseInt(btext[i], 32).toString(2)
            isb = ("00000" + isb).slice(-5)
            for (let j = 0; j < 5; j++) {
                if (i * 5 + j >= (by - 1) * bx) break
                board.getCellForNum(i * 5 + j).bb = !!(+isb[j])
            }
        }

        btext = btext.slice(wbtextlength)

        board.makeroom()

        var c = 0
        for (let i = 0; i < btext.length; i++) {
            var n = parseInt(btext[i], 36)
            if (n <= 4) {
                let cell = board.getCellForNum(c)
                let d = [dir.U, dir.U, dir.D, dir.L, dir.R][n]
                cell.allow(d)
                cell.isq = true
                c++
            } else {
                c = c + (n - 4)
            }
        }

        board.setup()

        return board
    }

    static decodeBorder(borderString: string) {

        var border = borderString.trim().split("\n")
        let by = (border.length - 1) / 2
        let bx = (border[0].length - 1) / 2

        let board = new Board(bx, by)

        for (let cell of board) {
            let y = cell.y
            let x = cell.x
            cell.br = border[y * 2 + 1][x * 2 + 2] != "　"
            cell.bb = border[y * 2 + 2][x * 2 + 1] != "　"
        }

        board.setup()

        return board
    }

    static encodepzpr(board:Board) {
        var txt = ""
        txt =
            txt + "pzprv3\ntoichika\n" + board.by + "\n" + board.bx + "\n" + board.roomlength + "\n"
        for (let cell of board.inverted()) {
            txt = txt + cell.roomno + " "
            if (cell.x == board.bx - 1) txt += "\n"
        }
        for (let cell of board.inverted()) {
            if (cell.isq) {
                txt = txt + cell.content?.pzpr ?? ""
            } else {
                txt = txt + ". "
            }

            if (cell.x == board.bx - 1) txt += "\n"
        }
        for (let cell of board.inverted()) {
            if (!cell.isq) {
                txt = txt + cell.content?.pzpr ?? ""
            } else {
                txt = txt + ". "
            }
            if (cell.x == board.bx - 1) txt += "\n"
        }
        txt += "\n"
        txt += 'history:{\n "type": "pzpr",\n "version": 0.4\n}'
        return txt
    }

    static download(text: string) {
        //ファイルを作ってダウンロードします。
        var downLoadLink = document.createElement("a")
        downLoadLink.download = "toichika.txt"
        downLoadLink.href = URL.createObjectURL(new Blob([text], { type: "text.plain" }))
        downLoadLink.dataset.downloadurl = [
            "text/plain",
            downLoadLink.download,
            downLoadLink.href,
        ].join(":")
        downLoadLink.click()
    }
}

export default IO