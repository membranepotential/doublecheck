const DEFAULT_MESSAGE = 'Loading...';

const state = $state({
  visible: false,
  message: DEFAULT_MESSAGE,
});

export const loader = {
  get visible() {
    return state.visible;
  },

  get message() {
    return state.message;
  },

  show(message: string = DEFAULT_MESSAGE) {
    state.message = message;
    state.visible = true;
  },

  hide() {
    state.visible = false;
  },
};
