class Mark{
    blank: boolean
    left: boolean
    right: boolean
    top: boolean
    down: boolean

    constructor(){
        this.blank = true
        this.top = true
        this.down = true
        this.left = true
        this.right = true
    }

    isBlank():boolean{
        return true
    }

    isArrow():boolean{
        return true
    }

    isInvalid(){
        return !this.blank
            && !this.top
            && !this.down
            && !this.left
            && !this.right
    }
}

class Cells extends Array<Cell>{

}

class Country extends Cells{

}

class Cell {
    x:number
    y:number
    mark: Mark
    country: Country
    hasPair: boolean

    constructor(x:number, y:number)
    {
        this.x = x
        this.y = y
        this.hasPair = false
        this.mark = new Mark();
        this.country = new Country();
    }

    get isBlank(){
        return this.mark.isBlank()
    }

    get isArrow(){
        return this.mark.isArrow()
    }

    solve(){
        if (this.isBlank || (this.isArrow && this.hasPair)){
            return 
        }

        if (this.isArrow){
            //矢印ハントする
        }

        if(false){
            //なんか矢印が入るチェック
        }

        //チェックする
    }
}

class Board {
    Cells: Cell[]
    Countries: Country[]

    constructor(){
        this.Cells = []
        this.Countries = []
    }

    solve(){
        
        let prev = "", now = ""
        let cnt = 0

        while(cnt < 100){
            prev = now
            for(const cell of this.Cells){
                cell.solve()
            }
            
            let result = this.Check();

            if (result == "complete"){
                break
            }
            if(result == "failed"){
                break
            }
            now = this.toText()
            if(prev == now){
                break
            }
            cnt++
        }

    }

    Check(): "complete" | "solving" | "failed" {
        return "complete"
    }

    toText(): string{
        return ""
    }
}

class Solver{
    board: Board
    constructor(){
        this.board = new Board()
    }

    loadPzpr(url: string){
        //ぱずぷれのURLを読み込んで新しいボードをセット
    }

    solve(){
        this.board.solve()
    }
}