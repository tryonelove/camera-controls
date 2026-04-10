export type Listener = ( event?: DispatcherEvent ) => void;

export interface DispatcherEvent {
	type: string;
	[ key: string ]: any;
}

export interface AddEventListenerOptions {
	signal?: AbortSignal;
}

interface ListenerEntry {
	listener: Listener;
	signal?: AbortSignal;
	abortHandler?: () => void;
}

export class EventDispatcher {

	private _listeners: { [ type: string ]: ListenerEntry[] } = {};

	/**
	 * Adds the specified event listener.
	 * @param type event name
	 * @param listener handler function
	 * @param options options with optional AbortSignal to cancel the listener
	 * @category Methods
	 */
	addEventListener( type: string, listener: Listener, options?: AddEventListenerOptions ): void {

		const signal = options?.signal;

		if ( signal?.aborted ) return;

		const listeners = this._listeners;

		if ( listeners[ type ] === undefined ) listeners[ type ] = [];

		const listenerArray = listeners[ type ];

		if ( listenerArray.findIndex( ( entry ) => entry.listener === listener ) !== - 1 ) return;

		const entry: ListenerEntry = { listener };

		if ( signal ) {

			const abortHandler = () => this.removeEventListener( type, listener );
			entry.signal = signal;
			entry.abortHandler = abortHandler;
			signal.addEventListener( 'abort', abortHandler, { once: true } );

		}

		listenerArray.push( entry );

	}

	/**
	 * Presence of the specified event listener.
	 * @param type event name
	 * @param listener handler function
	 * @category Methods
	 */
	hasEventListener( type: string, listener: Listener ): boolean {

		const listeners = this._listeners;

		return listeners[ type ] !== undefined &&
			listeners[ type ].findIndex( ( entry ) => entry.listener === listener ) !== - 1;

	}

	/**
	 * Removes the specified event listener
	 * @param type event name
	 * @param listener handler function
	 * @category Methods
	 */
	removeEventListener( type: string, listener: Listener ): void {

		const listeners = this._listeners;
		const listenerArray = listeners[ type ];

		if ( listenerArray !== undefined ) {

			const index = listenerArray.findIndex( ( entry ) => entry.listener === listener );

			if ( index !== - 1 ) {

				const entry = listenerArray[ index ];
				if ( entry.signal && entry.abortHandler ) {

					entry.signal.removeEventListener( 'abort', entry.abortHandler );

				}

				listenerArray.splice( index, 1 );

			}

		}

	}

	/**
	 * Removes all event listeners
	 * @param type event name
	 * @category Methods
	 */
	removeAllEventListeners( type?: string ): void {

		if ( ! type ) {

			for ( const t in this._listeners ) {

				for ( const entry of this._listeners[ t ] ) {

					if ( entry.signal && entry.abortHandler ) {

						entry.signal.removeEventListener( 'abort', entry.abortHandler );

					}

				}

			}

			this._listeners = {};
			return;

		}

		if ( Array.isArray( this._listeners[ type ] ) ) {

			for ( const entry of this._listeners[ type ] ) {

				if ( entry.signal && entry.abortHandler ) {

					entry.signal.removeEventListener( 'abort', entry.abortHandler );

				}

			}

			this._listeners[ type ].length = 0;

		}

	}

	/**
	 * Fire an event type.
	 * @param event DispatcherEvent
	 * @category Methods
	 */
	dispatchEvent( event: DispatcherEvent ): void {

		const listeners = this._listeners;
		const listenerArray = listeners[ event.type ];

		if ( listenerArray !== undefined ) {

			event.target = this;
			const array = listenerArray.slice( 0 );

			for ( let i = 0, l = array.length; i < l; i ++ ) {

				array[ i ].listener.call( this, event );

			}

		}

	}

}
