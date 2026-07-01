import { useEffect, useRef } from "react";
import { Animated, Dimensions, StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";
import { colors, fonts } from "../theme";

const { width } = Dimensions.get("window");
const LOGO_WIDTH = width * 0.62;
const LOGO_HEIGHT = LOGO_WIDTH * (645 / 858);

interface SplashAnimationProps {
  onComplete: () => void;
}

export function SplashAnimation({ onComplete }: SplashAnimationProps) {
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.82)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const appNameOpacity = useRef(new Animated.Value(0)).current;
  const screenOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      // Logo fades in and scales up from slightly small
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 40,
          friction: 7,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(200),
      // App name fades in
      Animated.timing(appNameOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.delay(150),
      // Tagline fades in
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      // Hold so user can read it
      Animated.delay(1400),
      // Fade everything out
      Animated.timing(screenOpacity, {
        toValue: 0,
        duration: 550,
        useNativeDriver: true,
      }),
    ]).start(() => onComplete());
  }, []);

  return (
    <Animated.View style={[styles.container, { opacity: screenOpacity }]}>
      {/* Logo */}
      <Animated.View
        style={[
          styles.logoWrap,
          {
            opacity: logoOpacity,
            transform: [{ scale: logoScale }],
          },
        ]}
      >
        <Svg width={LOGO_WIDTH} height={LOGO_HEIGHT} viewBox="980 275 858 645">
          {/* Main dark shape */}
          <Path
            fill="rgb(66,53,46)"
            d="M 1405.26 297.489 C 1462.62 297.927 1511.18 313.138 1558.32 346.209 C 1580.35 330.903 1604.2 319.438 1630.89 315.154 C 1664.41 309.445 1698.82 317.648 1726.16 337.87 C 1777.22 375.198 1799.77 445.933 1808.82 505.702 C 1798.69 505.768 1786.31 507.386 1776.29 509.03 C 1760.9 408.634 1702.09 298.493 1584.31 367.907 C 1636.49 417.749 1659.71 473.155 1668.7 543.902 C 1658.59 548.407 1646.98 554.949 1637.06 560.236 C 1635.54 543.358 1633.91 528.443 1630.01 511.944 C 1605.95 410.322 1528.37 341.3 1424.75 330.882 L 1424.77 398.931 C 1524.98 412.584 1588.22 484.609 1599.25 583.744 L 1566.93 607.27 C 1567.66 517.694 1514.59 446.427 1424.73 431.71 L 1424.75 499.425 C 1495.06 513.183 1527.88 569.221 1530.75 636.732 C 1518.48 646.748 1510.56 652.122 1496.87 660.085 C 1503.25 601.63 1483.89 551.663 1424.67 533.179 C 1425.32 592.045 1424.68 652.362 1424.63 711.29 C 1465.81 707.076 1510.15 688.592 1541.75 662.07 C 1621.46 595.15 1708.1 535.502 1816.58 531.719 C 1728.39 631.534 1652.79 731.493 1592.65 850.969 C 1585.1 865.963 1576.58 886.716 1567.84 900.351 C 1544.12 898.514 1535.4 895.016 1514.88 882.966 C 1472.39 857.531 1437.13 821.62 1412.47 778.666 C 1410.66 775.464 1410.51 774.003 1407.65 772.29 C 1396.98 790.07 1385.75 808.21 1371.37 824.383 C 1344.8 854.247 1308.31 884.506 1269.96 897.663 C 1265.66 899.137 1252.98 899.717 1247.98 899.996 C 1234.31 873.502 1222.01 847.419 1207.62 820.96 C 1148.13 711.604 1082.45 624.038 999.775 531.956 C 1078.03 532.707 1161.72 573.655 1222.61 620.512 C 1282.08 666.273 1312.02 701.227 1391.27 711.386 L 1391.31 533.028 C 1331.64 548.249 1314.84 604.816 1319.18 659.831 C 1305.32 652.038 1297.7 646.691 1285.35 636.678 C 1288.78 569.189 1321.1 513.518 1391.24 499.57 L 1391.33 431.816 C 1352.01 438.107 1321.15 452.677 1294.37 482.448 C 1263.71 516.57 1247.66 561.358 1249.68 607.186 C 1238.88 599.215 1228 591.363 1217.04 583.631 C 1228.26 484.488 1290.94 412.816 1391.29 399.164 C 1391.01 376.681 1391.29 353.613 1391.29 331.081 C 1267.29 341.612 1186.77 439.087 1179.54 560.115 C 1168.87 554.725 1158.23 549.274 1147.62 543.76 C 1155.85 472.317 1180.82 418.229 1232 367.981 C 1115.27 296.927 1055.27 409.727 1039.91 509.096 C 1030.21 507.121 1017.32 506.078 1007.45 505.657 C 1014.58 459.64 1026.67 417.128 1052.68 378.036 C 1103.64 301.475 1186.48 296.507 1258.38 345.782 C 1302.83 314.11 1351.13 299.315 1405.26 297.489 z"
          />
          {/* Left accent */}
          <Path
            fill="rgb(239,235,230)"
            d="M 1086.12 581.776 C 1100.37 585.518 1126.98 598.457 1139.96 605.685 C 1166.05 620.144 1190.99 636.578 1214.57 654.843 C 1220.59 659.503 1227.17 664.823 1232.85 669.908 C 1275.79 708.369 1327.07 736.538 1385 743.298 C 1370.85 772.565 1357.84 792.211 1335.21 815.654 C 1313.11 837.823 1294.06 850.778 1266.39 864.334 C 1254.69 838.013 1237.92 808.332 1223.79 783.036 C 1183.23 710.41 1137.82 646.618 1086.12 581.776 z"
          />
          {/* Right accent — fixed typo: 773.1111431.44 → 773.111 1431.44 */}
          <Path
            fill="rgb(239,235,230)"
            d="M 1728.45 582.028 L 1729.29 582.29 C 1729.2 582.986 1683.33 642.402 1678.08 649.659 C 1629.03 717.205 1586.1 788.995 1549.81 864.174 C 1523.4 851.896 1504.15 837.601 1483.12 817.677 C 1459.65 793.995 1445.82 773.111 1431.44 743.299 C 1490.54 737.086 1543.14 706.396 1586.62 667.254 C 1596.86 658.044 1610.42 648.185 1621.6 640.155 C 1654.45 616.084 1690.39 596.533 1728.45 582.028 z"
          />
        </Svg>
      </Animated.View>

      {/* App name */}
      <Animated.Text style={[styles.appName, { opacity: appNameOpacity }]}>
        Tala
      </Animated.Text>

      {/* Tagline */}
      <Animated.Text style={[styles.tagline, { opacity: taglineOpacity }]}>
        THE QUIET COMPANION
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.alabasterPaper,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  },
  logoWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  appName: {
    fontFamily: fonts.serif.bold,
    fontSize: 38,
    color: colors.espresso,
    letterSpacing: 3,
    marginTop: 20,
  },
  tagline: {
    fontFamily: fonts.sans.light,
    fontSize: 11,
    color: colors.sandMuted,
    letterSpacing: 4,
    textTransform: "uppercase",
    marginTop: 6,
  },
});
