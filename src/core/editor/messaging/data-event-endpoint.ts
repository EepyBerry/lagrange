import type { DataEventPayloadTypeMap } from '@core/editor/messaging/data-event.types.ts';
import { nanoid } from 'nanoid';

/**
 * Data event endpoint; manages emission and reception for itself
 * @see DataEventPayload
 */
export class DataEventEndpoint<TKey extends keyof DataEventPayloadTypeMap> {
  public id: string;
  private readonly _listeners: DataEventEndpoint<keyof DataEventPayloadTypeMap>[] = [];
  public readonly eventHandlers: Map<TKey, (payload: DataEventPayloadTypeMap[TKey]) => void>;

  private _globalHandler: () => void = () => {};
  private _canProcess: (payload: DataEventPayloadTypeMap[TKey]) => boolean = () => true;

  constructor(id?: string) {
    this.id = id ?? nanoid();
    this.eventHandlers = new Map<TKey, (payload: DataEventPayloadTypeMap[TKey]) => void>();
  }

  // ------------------------------------------------------------------------------------------------------------------
  // Linking

  /**
   * Adds one or more listeners to this instance's list
   * @param endpoints
   */
  public addListeners(endpoints: DataEventEndpoint<keyof DataEventPayloadTypeMap>[]) {
    for (const endpoint of endpoints) {
      if (!this._listeners.includes(endpoint)) {
        this._listeners.push(endpoint);
      }
    }
  }

  /**
   * Removes a listener from this instance's list if it exists
   * @param id id of the listener to remove
   */
  public disconnectListenerWithId(id: string) {
    const index = this._listeners.findIndex((listener) => listener.id === id);
    if (index !== -1) {
      this._listeners.splice(index, 1);
    } else {
      console.warn(`Cannot disconnect DataEventEndpoint listener: element with id ${id} not found`);
    }
  }

  /**
   * Clears this instance's configuration
   */
  public dispose() {
    this._listeners.splice(0);
    this.eventHandlers.clear();
  }

  // ------------------------------------------------------------------------------------------------------------------
  // Accessors

  protected get globalHandler() {
    return this._globalHandler;
  }

  public get canProcess() {
    return this._canProcess;
  }
  public set canProcess(predicate: (payload: DataEventPayloadTypeMap[TKey]) => boolean) {
    this._canProcess = predicate;
  }

  // ------------------------------------------------------------------------------------------------------------------
  // Emission

  /**
   * Emits the given event. Each listener is then synchronously called as follows:
   * - the listener's global handler is called first, regardless the former's configuration (no-op by default)
   * - if the listener's {@link canProcess} condition passes AND a corresponding handler exists for the event, it then processes said event
   * @param key the event key
   * @param payload the event payload
   */
  public emit<EKey extends TKey>(key: EKey, payload: DataEventPayloadTypeMap[EKey]): void {
    for (let i = 0; i < this._listeners.length; i++) {
      const listener = this._listeners[i];
      if (listener.globalHandler) {
        listener.globalHandler();
      }
      if (listener.canProcess(payload) && listener.eventHandlers.has(key)) {
        listener.processEvent(key, payload);
      }
    }
  }

  // ------------------------------------------------------------------------------------------------------------------
  // Reception

  /**
   * Sets the global handler. This handler triggers regardless of {@link canProcess} and registered {@link eventHandlers} entries
   * @param handler the handler to call
   */
  public onAny(handler: () => void): this {
    this._globalHandler = handler;
    return this;
  }

  /**
   * Registers a handler for the given event key
   * @param key the event key
   * @param handle the handler to call
   */
  public on<EKey extends TKey>(key: EKey, handle: (event: DataEventPayloadTypeMap[EKey]) => void): this {
    this.eventHandlers.set(key, handle as (event: DataEventPayloadTypeMap[TKey]) => void);
    return this;
  }

  protected processEvent<EKey extends TKey>(key: EKey, payload: DataEventPayloadTypeMap[EKey]) {
    this.eventHandlers.get(key)?.(payload);
  }
}
