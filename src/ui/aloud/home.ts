/** Whether it's open as an app from an iPhone's or iPad's Home Screen, which asks for the microphone again each time it's opened. */
export const homeScreen = (): boolean => navigator.vendor.startsWith('Apple') && (matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true)
