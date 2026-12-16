declare global {
    interface Array<T> {
        unique(): Array<T>
        remove(x: T): void
    }
}

export const register = () => {
    Array.prototype.unique = function () {
        return this.filter((c, i) => this.indexOf(c) == i)
    }

    Array.prototype.remove = function <T>(x: T) {
        let i = this.indexOf(x)
        if (i >= 0) this.splice(i, 1)
    }
}