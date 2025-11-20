import { useRouter } from "expo-router";
import { FlatList, ScrollView, StyleSheet, Text, View, Pressable } from "react-native";
import { useEffect, useMemo, useState } from "react";
import { useTodos } from "../src/hooks/useTodos";
import { useNotes } from "../src/hooks/useNotes";
import { useEvents } from "../src/hooks/useEvents";
import { useSummary } from "../src/hooks/useSummary";
import { colors } from "../src/theme";
import type { Todo } from "../src/types";
import { Sidebar } from "../src/components/dashboard/Sidebar";
import { CalendarView } from "../src/components/dashboard/CalendarView";
import { StickyWall } from "../src/components/dashboard/StickyWall";
import { PopUpAddTask } from "../src/components/dashboard/PopUpAddTask";
import { AddEventModal } from "../src/components/dashboard/AddEvent";
import { AddStickyNoteModal } from "../src/components/dashboard/AddStickyNote";
import { clearToken, getToken, onTokenChange } from "../src/lib/auth";

type ViewKey = "upcoming" | "today" | "calendar" | "sticky" | "work" | "summary";

export default function DashboardScreen() {
  const { todos, loading, error, busyId, createTodo, updateTodoTitle, toggleTodo, removeTodo } =
    useTodos();
  const { notes, createNote, deleteNote } = useNotes();
  const { events, createEvent } = useEvents();
  const { summary, loading: summaryLoading, error: summaryError, refresh: refreshSummary } =
    useSummary();
  const [view, setView] = useState<ViewKey>("today");
  const [activeList, setActiveList] = useState<string | undefined>(undefined);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDueDate, setNewDueDate] = useState("");
  const [newDueTime, setNewDueTime] = useState("");
  const [newCategory, setNewCategory] = useState("general");
  const [showEventModal, setShowEventModal] = useState(false);
  const [eventTitle, setEventTitle] = useState("");
  const [eventDayOrDate, setEventDayOrDate] = useState("");
  const [eventStartDate, setEventStartDate] = useState("");
  const [eventEndDate, setEventEndDate] = useState("");
  const [eventStart, setEventStart] = useState("");
  const [eventEnd, setEventEnd] = useState("");
  const [eventMode, setEventMode] = useState<"day" | "week" | "month">("day");
  const [eventColor, setEventColor] = useState("#d9f2f7");
  const [showStickyModal, setShowStickyModal] = useState(false);
  const [stickyTitle, setStickyTitle] = useState("");
  const [stickyBody, setStickyBody] = useState("");
  const [stickyColor, setStickyColor] = useState("#fef9c3");
  const router = useRouter();
  const [token, setToken] = useState<string | null>(getToken());
  const [editingId, setEditingId] = useState<number | null>(null);

  const now = useMemo(() => new Date(), []);
  const formatYMD = (d: Date) =>
    `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, "0")}-${d
      .getDate()
      .toString()
      .padStart(2, "0")}`;
  const nextDateForWeekday = (label: string) => {
    const map: Record<string, number> = {
      sun: 0,
      mon: 1,
      tue: 2,
      wed: 3,
      thu: 4,
      fri: 5,
      sat: 6,
    };
    const target = map[label.toLowerCase()];
    if (target === undefined) return new Date(now);
    const date = new Date(now);
    const diff = (target + 7 - date.getDay()) % 7 || 7;
    date.setDate(date.getDate() + diff);
    return date;
  };
  const buildDateTime = (dateStr: string, timeStr: string) =>
    `${dateStr}T${timeStr || "09:00"}:00`;
  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
  const isTomorrow = (date: Date) => {
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    return isSameDay(date, tomorrow);
  };
  const isThisWeek = (date: Date) => {
    const start = new Date(now);
    start.setDate(now.getDate() - now.getDay()); // Sunday start
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    return date >= start && date <= end;
  };

  const datedTodos = todos.map((t) => ({
    ...t,
    parsedDate: t.created_at ? new Date(t.created_at) : null,
    dueDate: t.due_at ? new Date(t.due_at) : null,
  }));

  const effectiveDate = (t: typeof datedTodos[number]) => t.dueDate ?? t.parsedDate ?? now;

  const todayTodos = datedTodos.filter((t) => isSameDay(effectiveDate(t), now));
  const tomorrowTodos = datedTodos.filter((t) => isTomorrow(effectiveDate(t)));
  const weekTodos = datedTodos.filter((t) => isThisWeek(effectiveDate(t)));
  const workTodos: Todo[] = [
    { id: 201, title: "Research content ideas", completed: false },
    { id: 202, title: "Create a database of guest authors", completed: false },
    { id: 203, title: "Create job posting for SEO specialist", completed: false },
    { id: 204, title: "Request design assets for landing page", completed: false },
    { id: 205, title: "Prepare collaboration proposals for Sales catchup", completed: false },
    { id: 206, title: "Adopt a link tracker tool", completed: false },
  ];

  const renderTask = (item: Todo) => {
    const isDone = !!item.completed;
    const disabled = busyId === item.id;
    const dueLabel = item.due_at ? new Date(item.due_at).toLocaleDateString() : null;
    return (
      <View style={[styles.taskRow, disabled && { opacity: 0.6 }]}>
        <Pressable style={styles.taskMain} onPress={() => toggleTodo(item)} disabled={disabled}>
          <View style={[styles.checkBox, isDone && styles.checkBoxDone]} />
          <Text style={[styles.taskText, isDone && styles.taskTextDone]} numberOfLines={1}>
            {item.title}
          </Text>
          {dueLabel ? <Text style={styles.duePill}>{dueLabel}</Text> : null}
        </Pressable>
        <View style={styles.taskActions}>
          <Pressable
            onPress={() => {
              setEditingId(item.id);
              setNewTitle(item.title);
              setNewDueDate(item.due_at ? item.due_at.slice(0, 10) : "");
              setNewDueTime(item.due_at ? item.due_at.slice(11, 16) : "");
              setNewCategory(item.category ?? "general");
              setShowAddModal(true);
            }}
            style={styles.actionBtn}
            disabled={disabled}
          >
            <Text style={styles.actionText}>Edit</Text>
          </Pressable>
          <Pressable
            onPress={() => removeTodo(item.id)}
            style={[styles.actionBtn, styles.deleteBtn]}
            disabled={disabled}
          >
            <Text style={[styles.actionText, styles.deleteText]}>Delete</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  const sectionCard = (title: string, data: Todo[]) => (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Pressable
          onPress={() => {
            setEditingId(null);
            setNewTitle("");
            setNewDueDate(formatYMD(now));
            setNewDueTime("09:00");
            setShowAddModal(true);
          }}
        >
          <Text style={styles.addLink}>+ Add New Task</Text>
        </Pressable>
      </View>
      <View style={styles.sectionList}>
        {loading ? (
          <Text style={styles.muted}>Loading...</Text>
        ) : data.length === 0 ? (
          <Text style={styles.muted}>No tasks yet</Text>
        ) : (
          <FlatList
            data={data}
            keyExtractor={(t) => t.id.toString()}
            renderItem={({ item }) => renderTask(item)}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={styles.divider} />}
          />
        )}
      </View>
    </View>
  );

  const renderContent = useMemo(() => {
    if (view === "calendar") {
      return (
        <View style={styles.column}>
          <CalendarView
            dateLabel="Your schedule"
            events={events}
            onAddEvent={(mode) => {
              setEventMode(mode);
              setEventDayOrDate("");
              const baseDate = formatYMD(new Date());
              setEventStartDate(baseDate);
              setEventEndDate(baseDate);
              setEventStart("09:00");
              setEventEnd("10:00");
              setEventColor("#d9f2f7");
              setShowEventModal(true);
            }}
          />
        </View>
      );
    }

    if (view === "summary") {
      return (
        <View style={styles.column}>
          <View style={styles.headerRow}>
            <Text style={styles.pageTitle}>Summarization</Text>
          </View>
          {summaryError ? (
            <Text style={[styles.muted, { color: "#b91c1c" }]}>{summaryError}</Text>
          ) : null}
          <View style={[styles.sectionCard, { gap: 14 }]}>
            <View style={styles.summaryGrid}>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Total Tasks</Text>
                <Text style={styles.summaryValue}>{summary?.total ?? "-"}</Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Completed</Text>
                <Text style={styles.summaryValue}>{summary?.completed ?? "-"}</Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Pending</Text>
                <Text style={styles.summaryValue}>{summary?.pending ?? "-"}</Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Completion Rate</Text>
                <Text style={styles.summaryValue}>
                  {summary?.completion_rate != null ? `${summary.completion_rate}%` : "-"}
                </Text>
              </View>
            </View>
            <View>
              <Text style={styles.sectionTitle}>By Category</Text>
              <View style={styles.barList}>
                {(summary?.categories ?? []).map((c) => {
                  const pct =
                    summary && summary.total > 0 ? Math.round((c.total / summary.total) * 100) : 0;
                  const donePct = c.total > 0 ? Math.round((c.completed / c.total) * 100) : 0;
                  return (
                    <View key={c.category} style={styles.barItem}>
                      <View style={styles.barHeader}>
                        <Text style={styles.barLabel}>{c.category}</Text>
                        <Text style={styles.barMeta}>
                          {c.completed}/{c.total} done ({donePct}%)
                        </Text>
                      </View>
                      <View style={styles.barTrack}>
                        <View style={[styles.barFill, { width: `${pct}%` }]} />
                        <View
                          style={[
                            styles.barFillDone,
                            { width: `${pct * (donePct / 100)}%` },
                          ]}
                        />
                      </View>
                    </View>
                  );
                })}
                {summaryLoading ? <Text style={styles.muted}>Loading...</Text> : null}
                {!summaryLoading && (summary?.categories?.length ?? 0) === 0 ? (
                  <Text style={styles.muted}>No tasks yet</Text>
                ) : null}
              </View>
            </View>
          </View>
        </View>
      );
    }

    if (view === "sticky") {
      return (
        <View style={styles.column}>
          <View style={styles.headerRow}>
            <Text style={styles.pageTitle}>Sticky Wall</Text>
          </View>
          <View style={styles.sectionCard}>
            <StickyWall
              notes={notes.map((n) => ({
                id: n.id,
                title: n.title,
                body: n.body ?? "",
                color: n.color,
              }))}
              onAdd={() => {
                setStickyTitle("");
                setStickyBody("");
                setStickyColor("#fef9c3");
                setShowStickyModal(true);
              }}
              onDelete={(id) => deleteNote(id)}
            />
          </View>
        </View>
      );
    }

    if (view === "work") {
      return (
        <>
          <View style={styles.headerRow}>
            <Text style={styles.pageTitle}>Work</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{workTodos.length}</Text>
            </View>
          </View>
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Add New Task</Text>
        <Pressable
          onPress={() => {
            setEditingId(null);
            setNewTitle("");
            setNewDueDate(formatYMD(now));
            setNewDueTime("09:00");
            setShowAddModal(true);
          }}
        >
          <Text style={styles.addLink}>+ Add</Text>
        </Pressable>
      </View>
            <View style={styles.sectionList}>
              {workTodos.map((item) => (
                <View key={item.id} style={styles.taskRow}>
                  <View style={styles.checkBox} />
                  <Text style={styles.taskText} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.chevron}>›</Text>
                </View>
              ))}
            </View>
          </View>
        </>
      );
    }

    if (view === "today") {
      return (
        <>
          <View style={styles.headerRow}>
            <Text style={styles.pageTitle}>Today</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{todayTodos.length}</Text>
            </View>
          </View>
          {error ? <Text style={[styles.muted, { color: "#b91c1c" }]}>{error}</Text> : null}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Add New Task</Text>
            <Pressable onPress={() => setShowAddModal(true)}>
              <Text style={styles.addLink}>+ Add</Text>
            </Pressable>
          </View>
            <View style={styles.sectionList}>
              {loading ? (
                <Text style={styles.muted}>Loading...</Text>
              ) : todayTodos.length === 0 ? (
                <Text style={styles.muted}>No tasks for today</Text>
              ) : (
                <FlatList
                  data={todayTodos}
                  keyExtractor={(t) => t.id.toString()}
                  renderItem={({ item }) => renderTask(item)}
                  scrollEnabled={false}
                  ItemSeparatorComponent={() => <View style={styles.divider} />}
                />
              )}
            </View>
          </View>
        </>
      );
    }

    // default to upcoming layout
    return (
      <>
        <View style={styles.headerRow}>
          <Text style={styles.pageTitle}>Upcoming</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>{todos.length}</Text>
          </View>
        </View>
        {error ? <Text style={[styles.muted, { color: "#b91c1c" }]}>{error}</Text> : null}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Today</Text>
            <Pressable onPress={() => setShowAddModal(true)}>
              <Text style={styles.addLink}>+ Add New Task</Text>
            </Pressable>
          </View>
          <View style={styles.sectionList}>
            {loading ? (
              <Text style={styles.muted}>Loading...</Text>
            ) : todayTodos.length === 0 ? (
              <Text style={styles.muted}>No tasks yet</Text>
            ) : (
              <FlatList
                data={todayTodos}
                keyExtractor={(t) => t.id.toString()}
                renderItem={({ item }) => renderTask(item)}
                scrollEnabled={false}
                ItemSeparatorComponent={() => <View style={styles.divider} />}
              />
            )}
          </View>
        </View>
        <View style={styles.gridRow}>
          <View style={styles.gridCol}>{sectionCard("Tomorrow", tomorrowTodos)}</View>
          <View style={styles.gridCol}>{sectionCard("This Week", weekTodos)}</View>
        </View>
      </>
    );
  }, [view, todayTodos, tomorrowTodos, weekTodos, loading, error, todos.length, workTodos.length]);

  useEffect(() => {
    if (!token) {
      router.replace("/login");
    }
    const unsubscribe = onTokenChange((next) => {
      setToken(next);
      if (!next) router.replace("/login");
    });
    refreshSummary();
    return () => {
      if (typeof unsubscribe === "function") {
        unsubscribe();
      }
    };
  }, [router, token, refreshSummary]);

  const handleLogout = () => {
    clearToken();
    router.replace("/login");
  };

  return (
    <View style={styles.page}>
      <Sidebar
        active={view}
        onChange={setView}
        counts={{
          upcoming: todos.length,
          today: todayTodos.length,
          calendar: events.length,
          sticky: notes.length,
          work: workTodos.length,
          summary: summary?.total ?? 0,
        }}
        activeList={activeList}
        onListChange={(key) => {
          setActiveList(key);
          if (key === "work") setView("work");
        }}
        onLogout={handleLogout}
      />
      <ScrollView style={styles.main} contentContainerStyle={styles.mainContent}>
        {renderContent}
      </ScrollView>

      <PopUpAddTask
        visible={showAddModal}
        value={newTitle}
        dueDate={newDueDate}
        dueTime={newDueTime}
        onChange={setNewTitle}
        onChangeDueDate={setNewDueDate}
        onChangeDueTime={setNewDueTime}
        onCancel={() => {
          setNewTitle("");
          setNewDueDate("");
          setNewDueTime("");
          setEditingId(null);
          setShowAddModal(false);
        }}
        onSave={() => {
          if (newTitle.trim()) {
            const due_at =
              newDueDate && newDueTime ? `${newDueDate}T${newDueTime}:00` : undefined;
            if (editingId) {
              updateTodoTitle(editingId, newTitle.trim(), due_at, newCategory);
            } else {
              createTodo(newTitle.trim(), due_at, newCategory);
            }
            setNewTitle("");
            setNewDueDate("");
            setNewDueTime("");
            setNewCategory("general");
            setEditingId(null);
            setShowAddModal(false);
          }
        }}
        titleText={editingId ? "Edit Task" : "Add Task"}
        primaryLabel={editingId ? "Update task" : "Set task"}
        categories={["general", "work", "sport", "me time", "personal", "urgent"]}
        category={newCategory}
        onChangeCategory={setNewCategory}
      />

      <AddEventModal
        visible={showEventModal}
        title={eventTitle}
        context={eventMode}
        dayOrDate={eventDayOrDate}
        startDate={eventStartDate}
        endDate={eventEndDate}
        startTime={eventStart}
        endTime={eventEnd}
        modeLabel={eventMode === "day" ? "Day view" : eventMode === "week" ? "Week view" : "Month view"}
        color={eventColor}
        onChangeTitle={setEventTitle}
        onChangeDayOrDate={setEventDayOrDate}
        onChangeStartDate={setEventStartDate}
        onChangeEndDate={setEventEndDate}
        onChangeStart={setEventStart}
        onChangeEnd={setEventEnd}
        onChangeColor={setEventColor}
        onCancel={() => {
          setEventTitle("");
          setEventDayOrDate("");
          setEventStartDate("");
          setEventEndDate("");
          setEventStart("");
          setEventEnd("");
          setEventColor("#d9f2f7");
          setShowEventModal(false);
        }}
        onSave={() => {
          const title = eventTitle.trim();
          if (!title) return;
          const baseDate =
            eventMode === "week" && eventDayOrDate
              ? formatYMD(nextDateForWeekday(eventDayOrDate))
              : eventStartDate || formatYMD(new Date());
          const endDateValue = eventEndDate || baseDate;
          const start_at = buildDateTime(baseDate, eventStart || "09:00");
          const end_at = buildDateTime(endDateValue, eventEnd || "10:00");
          createEvent({
            title,
            start_at,
            end_at,
            color: eventColor,
          });
          setEventTitle("");
          setEventDayOrDate("");
          setEventStartDate("");
          setEventEndDate("");
          setEventStart("");
          setEventEnd("");
          setEventColor("#d9f2f7");
          setShowEventModal(false);
        }}
      />

      <AddStickyNoteModal
        visible={showStickyModal}
        title={stickyTitle}
        body={stickyBody}
        color={stickyColor}
        onChangeTitle={setStickyTitle}
        onChangeBody={setStickyBody}
        onChangeColor={setStickyColor}
        onCancel={() => {
          setStickyTitle("");
          setStickyBody("");
          setStickyColor("#fef9c3");
          setShowStickyModal(false);
        }}
        onSave={() => {
          if (stickyTitle.trim()) {
            createNote({ title: stickyTitle.trim(), body: stickyBody, color: stickyColor });
          }
          setStickyTitle("");
          setStickyBody("");
          setStickyColor("#fef9c3");
          setShowStickyModal(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#f5f5f7",
  },
  main: {
    flex: 1,
  },
  mainContent: {
    padding: 18,
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0f172a",
  },
  countBadge: {
    minWidth: 32,
    height: 28,
    borderRadius: 10,
    backgroundColor: "#0f172a",
    alignItems: "center",
    justifyContent: "center",
  },
  countBadgeText: {
    color: "#fff",
    fontWeight: "800",
  },
  sectionCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    padding: 14,
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0f172a",
  },
  addLink: {
    color: colors.accent,
    fontWeight: "700",
    fontSize: 14,
  },
  sectionList: {
    gap: 8,
  },
  divider: {
    height: 1,
    backgroundColor: "#e5e7eb",
    marginVertical: 6,
  },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  taskMain: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  checkBox: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#d1d5db",
    backgroundColor: "#fff",
  },
  checkBoxDone: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  taskText: {
    flex: 1,
    color: "#0f172a",
    fontSize: 14,
  },
  taskTextDone: {
    color: "#9ca3af",
    textDecorationLine: "line-through",
  },
  chevron: {
    color: "#9ca3af",
    fontSize: 18,
    fontWeight: "700",
  },
  taskActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  actionBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  deleteBtn: {
    borderColor: "#fecaca",
    backgroundColor: "#fef2f2",
  },
  actionText: {
    color: "#0f172a",
    fontWeight: "700",
    fontSize: 12,
  },
  deleteText: {
    color: "#b91c1c",
  },
  duePill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#eef2ff",
    color: "#312e81",
    fontSize: 11,
    fontWeight: "700",
  },
  muted: {
    color: "#94a3b8",
  },
  gridRow: {
    flexDirection: "row",
    gap: 14,
  },
  gridCol: {
    flex: 1,
  },
  column: {
    gap: 14,
  },
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  summaryCard: {
    flexBasis: "48%",
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  summaryLabel: {
    color: "#475569",
    fontWeight: "700",
    fontSize: 12,
  },
  summaryValue: {
    color: "#0f172a",
    fontWeight: "800",
    fontSize: 22,
    marginTop: 4,
  },
  barList: {
    gap: 10,
    marginTop: 6,
  },
  barItem: {
    gap: 6,
  },
  barHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  barLabel: {
    fontWeight: "800",
    color: "#0f172a",
  },
  barMeta: {
    color: "#475569",
    fontWeight: "600",
    fontSize: 12,
  },
  barTrack: {
    height: 12,
    borderRadius: 999,
    backgroundColor: "#e2e8f0",
    overflow: "hidden",
    position: "relative",
  },
  barFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: "#c7d2fe",
  },
  barFillDone: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: "#4ade80",
  },
});
