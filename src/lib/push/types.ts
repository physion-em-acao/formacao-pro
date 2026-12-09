/** Contrato lido pelo service worker (public/sw.js) no evento `push`. */
export interface PushPayload {
  title: string;
  body: string;
  url: string;
  tag?: string;
}

export interface PushDeliverySummary {
  sent: number;
  failed: number;
  removed: number;
}
