import { Body, Equator, Horizon, MakeTime, Observer, SiderealTime } from "astronomy-engine";

export function sunAltitude(date: Date, lat: number, lon: number): number {
  const time = MakeTime(date);
  const at = new Observer(lat, lon, 0);
  const eq = Equator(Body.Sun, time, at, true, true);
  return Horizon(time, at, eq.ra, eq.dec, "normal").altitude;
}

/** Local sidereal time in degrees. */
export const siderealDegrees = (date: Date, lon: number) => SiderealTime(MakeTime(date)) * 15 + lon;

type Stop = [altitude: number, zenith: string, middle: string, horizon: string];
export const SKY: Stop[] = [
  [-18, "#081826", "#10303d", "#28525a"],
  [-7, "#133349", "#3d5d70", "#c98a5c"],
  [0, "#1f4e70", "#5c7f8e", "#e3a765"],
  [15, "#1b567f", "#3f7fa3", "#a9c3c4"],
];

/** Interpolation segment for a solar altitude: index of the lower stop and the fraction towards the next. */
export function skySegment(altitude: number): [number, number] {
  if (altitude <= SKY[0][0]) return [0, 0];
  for (let i = 0; i < SKY.length - 1; i++)
    if (altitude < SKY[i + 1][0]) return [i, (altitude - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0])];
  return [SKY.length - 2, 1];
}
