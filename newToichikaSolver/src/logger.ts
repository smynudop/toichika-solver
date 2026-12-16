type iLog = {
    level: number
    message: string
}

export const LogLevel = {
    phase: 10,
    normal: 5,
    detail: 3,
    debug: 1
} as const

export class Logger {
    list: iLog[]

    constructor() {
        this.list = []
    }

    add(message: string, level = 1) {
        this.list.push({
            message: message,
            level: level
        })
        $("#log").append(`<div>${message}</div>`)
    }
}