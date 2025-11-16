import { TypedEventTarget, defineTypedEvent } from 'typed-event-target';

export class FrameEvent extends defineTypedEvent('frame') {
  readonly timestamp: number; // performance.now() when created
  readonly data: ArrayBuffer; // PCM Int16 data

  constructor({ timestamp, data }: { timestamp: number; data: ArrayBuffer }) {
    super();
    this.timestamp = timestamp;
    this.data = data;
  }
}

export class LevelEvent extends defineTypedEvent('level') {
  readonly level: number;

  constructor(level: number) {
    super();
    this.level = level;
  }
}

export class ErrorEvent extends defineTypedEvent('error') {
  readonly message: string;

  constructor(message: string) {
    super();
    this.message = message;
  }
}

export class StartedEvent extends defineTypedEvent('started') {}
export class EndedEvent extends defineTypedEvent('ended') {}

export abstract class AudioFrameSource extends TypedEventTarget<
  FrameEvent | LevelEvent | StartedEvent | EndedEvent | ErrorEvent
> {
  constructor() {
    super();
  }

  abstract start(): Promise<void>;
  abstract stop(): Promise<void>;

  suspend?(): Promise<void>;
  resume?(): Promise<void>;

  abstract readonly isActive: boolean;
  abstract readonly speedMultiplier: number;

  get suspendable(): boolean {
    return this.suspend !== undefined && this.resume !== undefined;
  }
}
