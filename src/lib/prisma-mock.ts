const mockHandler = {
    get: (target: any, prop: string) => {
        if (prop === 'then') return undefined;
        return new Proxy(() => { }, {
            apply: () => {
                return Promise.resolve([])
            },
            get: (target: any, prop: string) => {
                if (prop === 'findMany') return () => Promise.resolve([])
                if (prop === 'findUnique') return () => Promise.resolve(null)
                if (prop === 'count') return () => Promise.resolve(0)
                return new Proxy({}, mockHandler)
            }
        })
    }
}

export const mockPrisma = new Proxy({}, mockHandler) as any
