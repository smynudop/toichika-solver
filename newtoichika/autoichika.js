let board

function range(n){
	let ar= []
	for(let i=0; i<n; i++){
		ar.push(i)
	}
	return ar
}

Array.prototype.lot = function(){
	return this[Math.floor(Math.random() * this.length)]
}

Array.prototype.remove = function(x){
	if(this.includes(x)){
		let i = this.indexOf(x)
		return [...this.slice(0,i), ...this.slice(i+1)]
	} else {
		return this
	}
}

function generate(){

$("#board").empty()

let boardx = $("#bx").val() -0
let boardy = $("#by").val() -0
board = []


for(let x of range(boardx)){
	board.push([])
	for(let y of range(boardy)){
		board[x].push({
			x:0,
			y:0,
			v:""
		})
	}
}


let rows = range(boardx + boardy) 
let cnt = 0
let c = 0

while(cnt<12 && rows.length && c<100){
	c++
	let n = rows.lot()
	console.log(n)
	let row,result,start, stop
	if(n<boardx){
		row = board[n].map((r) => r.x)
		result = pick(row)
		start = result[0]
		stop = result[1]
		if(!stop){
			rows = rows.remove(n)
			continue
		}
		cnt++
		for(let y = start; y<=stop; y++){
			if(y == start){
				board[n][y] = {
					x:2,
					y:2,
					v:"↓"
				}
			} else if( y == stop){
				board[n][y] = {
					x:2,
					y:2,
					v:"↑"
				}				
			} else {
				board[n][y] = {
					x:2,
					y:1,
					v:""
				}	
			}
		}
	} else {
		n = n - boardx
		row = board.map((r) => r[n]).map((r) => r.y)
		result = pick(row)
		start = result[0]
		stop = result[1]
		if(!stop){
			rows = rows.remove(n+boardx)
			continue
		}
		cnt++
		for(let x = start; x<=stop; x++){
			if(x == start){
				board[x][n] = {
					x:2,
					y:2,
					v:"→"
				}
			} else if( x == stop){
				board[x][n] = {
					x:2,
					y:2,
					v:"←"
				}			
			} else {
				board[x][n] = {
					x:1,
					y:2,
					v:""
				}	
			}
		}
	}
}


for(let y of range(boardy)){
	for(let x of range(boardx)){
		let cell = board[x][y]
		cell.bb = false
		cell.br = false
	}
}
for(let y of range(boardy)){
	for(let x of range(boardx)){
		let cell = board[x][y]

		if(cell.v == "→" || cell.v == "←"){
			if(cell.v == "→" && board[x+2][y].v == "←"){
				cell.br = true
				board[x+1][y].br = true
			}
			if(x>0 && board[x-1][y].x <2){
				board[x-1][y].br = true
			}
			if(x<boardx-1 && board[x+1][y].x <2){
				cell.br = true
			}

		}
		if(cell.v == "↑" || cell.v == "↓"){
			if(cell.v == "↓" && board[x][y+2].v == "↑"){
				cell.bb = true
				board[x][y+1].bb = true
			}
			if(y>0 && board[x][y-1].y <2){
				board[x][y-1].bb = true
			}
			if(y<boardy-1 && board[x][y+1].y <2){
				cell.bb = true
			}
		}
		if(x<boardx-1 && board[x][y].v != "" && board[x+1][y].v != ""){
			cell.br = true
		}
		if(y<boardy-1 && board[x][y].v != "" && board[x][y+1].v != ""){
			cell.bb = true
		}

	}
}


let url = "http://pzv.jp/p.html?toichika_edit/" + boardx + "/" + boardy + "/"
let vs = []
for(let x of range(boardx)){
	vs = vs.concat(board.map((b) => b[x]).map((c) => c.v))
}

for(let i=0 ; i< Math.ceil((boardx-1) * boardy / 5) ; i++){
	url += "0"
}

for(let i=0 ; i< Math.ceil(boardx * (boardy-1) / 5) ; i++){
	url += "0"
}

cnt = 5
let u = {"↑":1, "↓":2, "←":3, "→":4}
for(let v of vs){
	if(v!=""){
		if(cnt!=5){
			cnt--
			url += cnt.toString(36)
		}
		cnt=5
		url+=u[v]
	} else {
		cnt++
	}
	if(cnt==36){
		url+="z"
		cnt=5
	}
}
if(cnt!=5){
	url += cnt.toString(36)
}

$("<a></a>").attr("href",url).html("ぱずぷれv3").attr("target","_blank").appendTo("#board")


let table = $("<table></table>")
for(let y of range(boardy)){
	let tr = $("<tr></tr>")
	for(let x of range(boardx)){
		let cell = board[x][y]
		$("<td></td>").html(cell.v)
		              .toggleClass("br", cell.br)
		              .toggleClass("bb", cell.bb)
		              .appendTo(tr)
	}
	tr.appendTo(table)
}

table.appendTo("#board")
}




function pick(row){
	let opts = []
	for(let start = 0; start< row.length; start++){
		if(row[start] != 0) continue
		for(let stop = start; stop<row.length; stop++){
			if(row[stop] == 2) break
			if(stop - start < 2) continue
			if(row[stop] == 0) {
				for(let i of range(stop-start)){
					opts.push([start, stop])
				}
			}
		}
	}
	if(opts.length == 0) opts.push([false, false])
	return opts.lot()
}