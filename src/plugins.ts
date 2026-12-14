import {Component} from './defs';

export type Plugin<P, R = any> = (props: P) => R;

export interface PluginsStore<P, R = any> {
    add(plugin: Plugin<P, R>): this;
    apply(props: P): R;
    delete(plugin: Plugin<P, R>): void;
    empty(): boolean;
}

export function createPluginsStore<P, R = any>(): PluginsStore<P, R> {
    const plugins: Plugin<P, R>[] = [];
    const counts = new Map<Plugin<P, R>, number>();
    return {
        add(plugin) {
            const count = counts.get(plugin) ?? 0;
            counts.set(plugin, count + 1);
            if (count === 0) {
                plugins.push(plugin);
            }
            return this;
        },
        apply(props) {
            for (let i = plugins.length - 1; i >= 0; i--) {
                const result = plugins[i](props);
                if (result != null) {
                    return result;
                }
            }
            return null;
        },
        delete(plugin) {
            const count = counts.get(plugin);
            if (count == null) {
                return this;
            }
            if (count === 0) {
                counts.delete(plugin);
                const index = plugins.indexOf(plugin);
                if (index >= 0) {
                    plugins.splice(index, 1);
                }
            } else {
                counts.set(plugin, count - 1);
            }
            return this;
        },
        empty() {
            return plugins.length === 0;
        },
    };
}

function iterateComponentPlugins(
    type: Component,
    pairs: [symbol, PluginsStore<any>][],
    iterator: (plugins: PluginsStore<any>, plugin: Plugin<any>) => void,
) {
    pairs
        .filter(([key]) => type[key])
        .forEach(([key, plugins]) => {
            return type[key].forEach((plugin) => iterator(plugins, plugin));
        });
}

export function addComponentPlugins(
    type: Component,
    pairs: [symbol, PluginsStore<any>][],
) {
    iterateComponentPlugins(type, pairs, (plugins, plugin) =>
        plugins.add(plugin),
    );
}

export function deleteComponentPlugins(
    type: Component,
    pairs: [symbol, PluginsStore<any>][],
) {
    iterateComponentPlugins(type, pairs, (plugins, plugin) =>
        plugins.delete(plugin),
    );
}

interface PluginsAPI<T, K = any> {
    add(type: Component, plugin: Plugin<T, K>): PluginsAPI<T, K>;
}

export function createPluginsAPI<T, K = any>(key: symbol): PluginsAPI<T, K> {
    const api = {
        add(type: Component, plugin: Plugin<T, K>) {
            if (!type[key]) {
                type[key] = [];
            }
            type[key].push(plugin);
            return api;
        },
    };
    return api;
}
