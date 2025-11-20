import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { CalendarEvent } from "../../types";

type EventView = {
  id: string;
  title: string;
  startLabel: string;
  endLabel: string;
  color: string;
  weekDay: string; // MON, TUE, ...
  monthDay: string; // "01".."31"
};

type Props = {
  dateLabel: string;
  events: CalendarEvent[];
  onAddEvent?: (mode: "day" | "week" | "month") => void;
};

const MODES: Array<"day" | "week" | "month"> = ["day", "week", "month"];
const WEEK_DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTH_GRID = [
  ["31", "01", "02", "03", "04", "05", "06"],
  ["07", "08", "09", "10", "11", "12", "13"],
  ["14", "15", "16", "17", "18", "19", "20"],
  ["21", "22", "23", "24", "25", "26", "27"],
  ["28", "01", "02", "03", "04", "05", "06"],
];

const pad = (n: number) => n.toString().padStart(2, "0");
const formatTime = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const toMinutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

export function CalendarView({ dateLabel, events, onAddEvent }: Props) {
  const [mode, setMode] = useState<"day" | "week" | "month">("day");

  const mapped: EventView[] = useMemo(
    () =>
      events.map((e) => {
        const start = new Date(e.start_at);
        const end = new Date(e.end_at);
        return {
          id: e.id.toString(),
          title: e.title,
          startLabel: formatTime(start),
          endLabel: formatTime(end),
          color: e.color,
          weekDay: WEEK_DAYS[start.getDay()],
          monthDay: pad(start.getDate()),
        };
      }),
    [events]
  );

  const dayEvents = useMemo(
    () =>
      [...mapped].sort((a, b) => toMinutes(a.startLabel) - toMinutes(b.startLabel)),
    [mapped]
  );

  const eventsByDay = useMemo(() => {
    const map: Record<string, EventView[]> = {};
    WEEK_DAYS.forEach((d) => (map[d] = []));
    mapped.forEach((e) => {
      map[e.weekDay]?.push(e);
    });
    Object.values(map).forEach((arr) =>
      arr.sort((a, b) => toMinutes(a.startLabel) - toMinutes(b.startLabel))
    );
    return map;
  }, [mapped]);

  const eventsByDate = useMemo(() => {
    const map: Record<string, EventView[]> = {};
    MONTH_GRID.flat().forEach((d) => (map[d] = []));
    mapped.forEach((e) => {
      if (map[e.monthDay]) map[e.monthDay].push(e);
    });
    return map;
  }, [mapped]);

  const DayView = () => (
    <View style={styles.dayWrapper}>
      {dayEvents.map((item) => (
        <View key={item.id} style={[styles.dayEvent, { backgroundColor: item.color }]}>
          <Text style={styles.eventTitle}>{item.title}</Text>
          <Text style={styles.eventTime}>
            {item.startLabel} - {item.endLabel}
          </Text>
        </View>
      ))}
    </View>
  );

  const WeekView = () => (
    <View style={styles.weekWrapper}>
      <View style={styles.weekDaysHeader}>
        {WEEK_DAYS.map((d) => (
          <Text key={d} style={styles.weekDayLabel}>
            {d}
          </Text>
        ))}
      </View>
      <View style={styles.weekEvents}>
        {WEEK_DAYS.map((d) => (
          <View key={d} style={styles.weekColumn}>
            {eventsByDay[d].map((evt) => (
              <View
                key={evt.id}
                style={[styles.weekEvent, { backgroundColor: evt.color }]}
              >
                <Text style={styles.eventTitle}>{evt.title}</Text>
                <Text style={styles.eventTime}>
                  {evt.startLabel} - {evt.endLabel}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );

  const MonthView = () => (
    <View style={styles.monthWrapper}>
      <View style={styles.monthDaysHeader}>
        {WEEK_DAYS.map((d) => (
          <Text key={d} style={styles.monthDayLabel}>
            {d}
          </Text>
        ))}
      </View>
      <View style={{ gap: 12 }}>
        {MONTH_GRID.map((week, idx) => (
          <View key={idx} style={styles.monthRow}>
            {week.map((day) => (
              <View key={day} style={styles.monthCell}>
                <Text style={styles.monthDayNumber}>{day}</Text>
                <View style={styles.monthEvents}>
                  {eventsByDate[day].map((evt) => (
                    <View
                      key={evt.id}
                      style={[styles.monthEvent, { backgroundColor: evt.color }]}
                    />
                  ))}
                </View>
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerRow}>
        <Text style={styles.dateTitle}>{dateLabel}</Text>
        <Pressable style={styles.addBtn} onPress={() => onAddEvent?.(mode)}>
          <Text style={styles.addBtnText}>Add Event</Text>
        </Pressable>
      </View>
      <View style={styles.tabRow}>
        {MODES.map((m) => (
          <Pressable
            key={m}
            style={[styles.tab, mode === m && styles.tabActive]}
            onPress={() => setMode(m)}
          >
            <Text style={[styles.tabText, mode === m && styles.tabTextActive]}>
              {m[0].toUpperCase() + m.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      {mode === "day" && <DayView />}
      {mode === "week" && <WeekView />}
      {mode === "month" && <MonthView />}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    padding: 16,
    gap: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dateTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0f172a",
  },
  addBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  addBtnText: {
    color: "#0f172a",
    fontWeight: "700",
  },
  tabRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  tabActive: {
    backgroundColor: "#0f172a",
    borderColor: "#0f172a",
  },
  tabText: {
    color: "#0f172a",
    fontWeight: "700",
  },
  tabTextActive: {
    color: "#fff",
  },
  dayWrapper: {
    gap: 10,
  },
  dayEvent: {
    borderRadius: 10,
    padding: 12,
    gap: 4,
  },
  eventTitle: {
    fontWeight: "800",
    color: "#0f172a",
    fontSize: 14,
  },
  eventTime: {
    color: "#0f172a",
    fontSize: 12,
    fontWeight: "600",
  },
  weekWrapper: {
    gap: 14,
  },
  weekDaysHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 8,
  },
  weekDayLabel: {
    flex: 1,
    textAlign: "center",
    color: "#0f172a",
    fontWeight: "800",
    fontSize: 12,
  },
  weekEvents: {
    flexDirection: "row",
    gap: 8,
  },
  weekColumn: {
    flex: 1,
    gap: 10,
  },
  weekEvent: {
    borderRadius: 10,
    padding: 10,
    gap: 4,
  },
  monthWrapper: {
    gap: 12,
  },
  monthDaysHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 6,
  },
  monthDayLabel: {
    width: "14%",
    color: "#475569",
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
  },
  monthRow: {
    flexDirection: "row",
    gap: 6,
  },
  monthCell: {
    flex: 1,
    minHeight: 70,
    padding: 6,
    borderRadius: 8,
  },
  monthDayNumber: {
    color: "#0f172a",
    fontSize: 12,
    fontWeight: "700",
  },
  monthEvents: {
    marginTop: 6,
    gap: 4,
  },
  monthEvent: {
    height: 10,
    borderRadius: 999,
  },
});
