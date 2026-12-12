import { sleep } from '../shared';
import { host } from '../../host';

export let React: any;
export let ReactDOM: any;

export async function awaitReact() {
  while (!host.React || !host.ReactDOM) await sleep(200);
  React = host.React;
  ReactDOM = host.ReactDOM;
}

export async function awaitPlayer(timeoutMs = 10000) {
  const start = Date.now();
  const ready = () => !!host.Player?.service;
  while (!ready() && Date.now() - start < timeoutMs) await sleep(200);
}
