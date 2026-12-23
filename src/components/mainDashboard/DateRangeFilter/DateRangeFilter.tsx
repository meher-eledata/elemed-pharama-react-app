import React, { useState, useRef } from "react";
import {
  Box,
  Popper,
  Paper,
  Typography,
  ClickAwayListener,
} from "@mui/material";
import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";
import { Dayjs } from "dayjs";
import dayjs from "dayjs";
import { DATE_RANGE_LABELS } from "../../../config/label/DateRange.labels";
import {
  DATE_RANGE_BRAND_CONSTANTS,
  DATE_RANGE_CONSTANTS,
} from "../../../config/constants/DateRange.constants";
import { useBrandUi } from "../../../theme/brandAppTheme";

interface DateRangeFilterProps {
  dateRange: [Dayjs | null, Dayjs | null];
  onDateRangeChange: (newRange: [Dayjs | null, Dayjs | null]) => void;
  /** Days after today can't be picked (report periods). */
  disableFuture?: boolean;
  /** Longest allowed end − start, in days (the sales and scheduled-drugs reports reject more than 366). */
  maxRangeDays?: number;
  /** "Filter by Dates" above the field (default) or beside it. */
  labelPlacement?: "top" | "start";
}

const DateRangeFilter: React.FC<DateRangeFilterProps> = ({
  dateRange,
  onDateRangeChange,
  disableFuture,
  maxRangeDays,
  labelPlacement = "top",
}) => {
  const labelStart = labelPlacement === "start";
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<"start" | "end">("start");
  // Calendar value while drilling down through the year/month shortcuts (null
  // once it lands on a day view); undefined = not drilling, so the calendar
  // shows the range end being edited.
  const [draft, setDraft] = useState<Dayjs | null>();
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const brand = useBrandUi();
  const K = brand ? DATE_RANGE_BRAND_CONSTANTS : DATE_RANGE_CONSTANTS;
  const current = editing === "start" ? dateRange[0] : dateRange[1] || dateRange[0];
  const tooLong = (start: Dayjs, end: Dayjs) =>
    maxRangeDays !== undefined && end.startOf("day").diff(start.startOf("day"), "day") > maxRangeDays;
  // While picking the end, days past the allowed span are disabled; earlier days still re-pick the start.
  const maxEnd =
    editing === "end" && dateRange[0] && maxRangeDays !== undefined
      ? dateRange[0].add(maxRangeDays, "day")
      : undefined;

  const handleSelect = (newDate: Dayjs | null, selectionState?: string) => {
    if (!newDate) return;
    // Picking a year or month only navigates to the next view ("partial");
    // only a day pick ("finish") sets a range end.
    if (selectionState === "partial") {
      setDraft(newDate);
      return;
    }
    setDraft(undefined);
    const [start, end] = dateRange;

    if (editing === "start") {
      if (end && (newDate.isAfter(end, "day") || tooLong(newDate, end))) {
        onDateRangeChange([newDate, null]);
      } else {
        onDateRangeChange([newDate, end]);
      }
      // Auto-advance: the next click picks the END date. Without this, two clicks in a
      // row silently overwrote the start date.
      setEditing("end");
    } else {
      if (!start || newDate.isBefore(start, "day")) {
        // An end before the start becomes the new start — so the next click is the end.
        onDateRangeChange([newDate, null]);
        setEditing("end");
      } else {
        onDateRangeChange([start, newDate]);
        setOpen(false);
      }
    }
  };

  // A drill-down that lands on the day view selects no day (unless it is the
  // edited date's month): the shortcut picks carry a day the user never chose.
  const handleViewChange = (view: string) => {
    if (view === "day") {
      setDraft((d) => (d && !d.isSame(current, "month") ? null : d));
    }
  };

  return (
    <Box
      sx={{
        backgroundColor: "transparent",
        borderRadius: K.CONTAINER_RADIUS,
        padding: 0,
        display: "flex",
        flexDirection: labelStart ? "row" : "column",
        ...(labelStart && { flexWrap: "wrap", alignItems: "center" }),
        gap: labelStart ? "8px 12px" : 1,
        fontFamily: K.FONT_FAMILY,
      }}
    >
      <Typography
        sx={{
          fontFamily: K.FONT_FAMILY,
          fontWeight: "500",
          color: K.LABEL_COLOR,
          fontSize: labelStart ? "15px" : "12px",
        }}
      >
        {DATE_RANGE_LABELS.FILTER_TITLE}
      </Typography>
      <Box
        ref={anchorRef}
        sx={{
          border: open ? K.BOX_BORDER_OPEN : K.BOX_BORDER,
          boxShadow: open ? K.BOX_SHADOW_OPEN : "none",
          borderRadius: K.BOX_RADIUS,
          padding: K.BOX_PADDING,
          cursor: "pointer",
          width: K.BOX_WIDTH,
          height: K.FIELD_HEIGHT,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: K.BOX_GAP,
          ...(brand && { whiteSpace: "nowrap" }),
          backgroundColor: K.BOX_BG,
          color: K.BOX_TEXT_COLOR,
          fontFamily: K.FONT_FAMILY,
          fontSize: K.FONT_SIZE,
          fontWeight: K.FONT_WEIGHT,
          boxSizing: "border-box",
          transition: "border-color 0.2s ease",
          "&:hover": {
            border: open ? K.BOX_BORDER_OPEN : K.BOX_BORDER_HOVER,
          },
        }}
      >
        <Box
          onClick={(e) => {
            setEditing("start");
            setDraft(undefined);
            setOpen(true);
            e.stopPropagation();
          }}
          sx={{ flex: K.START_FLEX }}
        >
          {dateRange[0]
            ? dateRange[0].format("DD/MM/YYYY")
            : DATE_RANGE_LABELS.START_PLACEHOLDER}
        </Box>
        <Typography sx={{ mx: K.SEPARATOR_MX, color: K.SEPARATOR_COLOR, flex: K.SEPARATOR_FLEX, textAlign: "center", ...(brand && { font: "inherit" }) }}>
          –
        </Typography>
        <Box
          onClick={(e) => {
            setEditing("end");
            setDraft(undefined);
            setOpen(true);
            e.stopPropagation();
          }}
          sx={{ flex: K.END_FLEX }}
        >
          {dateRange[1]
            ? dateRange[1].format("DD/MM/YYYY")
            : DATE_RANGE_LABELS.END_PLACEHOLDER}
        </Box>
      </Box>
      <Popper
        open={open}
        anchorEl={anchorRef.current}
        placement="bottom-start"
        style={{ zIndex: 9999 }}
        disablePortal={false}
        modifiers={[
          {
            name: 'preventOverflow',
            enabled: true,
            options: {
              rootBoundary: 'viewport',
              tether: false,
            },
          },
          {
            name: 'flip',
            enabled: true,
          },
        ]}
      >
        <ClickAwayListener onClickAway={() => setOpen(false)}>
          <Paper
            sx={{
              mt: 1,
              p: 2,
              boxShadow: K.POPPER_SHADOW,
              border: K.POPPER_BORDER,
              borderRadius: K.POPPER_RADIUS,
              overflow: "visible",
              overflowY: "visible",
              overflowX: "visible",
              width: "242px",
              maxWidth: "242px",
              minWidth: "272px",
              // Sized by its content (height: auto). The day grid below reserves six rows, so a
              // month spanning SIX calendar weeks (e.g. August 2026) keeps its last row inside
              // the card and the height stays constant across months — only the day / month /
              // year views differ.
              height: "auto",
              position: "relative",
              zIndex: 9999,
              "&::-webkit-scrollbar": {
                display: "none !important",
                width: "0 !important",
                height: "0 !important",
              },
              scrollbarWidth: "none !important",
              msOverflowStyle: "none !important",
            }}
          >
            <Typography
              variant="body2"
              gutterBottom
              sx={{ fontFamily: K.FONT_FAMILY }}
            >
              {editing === "start"
                ? DATE_RANGE_LABELS.SELECT_START
                : DATE_RANGE_LABELS.SELECT_END}
            </Typography>
            {maxEnd && (
              <Typography
                variant="caption"
                sx={{ fontFamily: K.FONT_FAMILY, color: K.LABEL_COLOR, display: "block" }}
              >
                {DATE_RANGE_LABELS.MAX_RANGE_HINT.replace("{days}", String(maxRangeDays))}
              </Typography>
            )}
            <DateCalendar
              value={draft === undefined ? current : draft}
              onChange={handleSelect}
              disableFuture={disableFuture}
              maxDate={maxEnd}
              onViewChange={handleViewChange}
              views={["year", "month", "day"]}
              sx={
                {
                  "& .MuiPaper-root": {
                    borderRadius: "12px",
                    border: "1px solid #E6ECF5",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                    padding: "16px",
                    width: "242px",
                    maxWidth: "242px",
                    minWidth: "242px",
                  },
                  "& .MuiDayCalendar-root": {
                    width: "242px",
                    maxWidth: "242px",
                    marginTop:"-6px",
                  },
                  "& .MuiYearCalendar-root": {
                    marginLeft: K.YEAR_CALENDAR_OFFSET,
                    width: K.YEAR_CALENDAR_WIDTH
                  },
                  "& .MuiPickersYear-root": {
                    borderRadius: "20px",
                    padding: "8px 16px",
                    fontSize: "14px !important",
                    "&.Mui-selected": {
                      backgroundColor: `${K.DATE_SELECTED_BG} !important`,
                      color: `${K.DATE_SELECTED_TEXT} !important`,
                      borderRadius: "20px",
                      "&:hover": {
                        backgroundColor: `${K.DATE_SELECTED_HOVER_BG} !important`,
                      },
                    },
                    "&:hover": {
                      backgroundColor: K.DATE_HOVER_BG,
                      color: K.DATE_HOVER_TEXT,
                      borderRadius: "20px",
                    },
                  },
                  "& .MuiMonthCalendar-root": {
                    marginLeft: K.MONTH_CALENDAR_OFFSET,
                    width: K.MONTH_CALENDAR_WIDTH,
                    columnGap: "38px",
                    padding:"-2px",
                  },
                  "& .MuiPickersMonth-root": {
                    fontSize: "14px !important",
                    "&.Mui-selected": {
                      backgroundColor: `${K.DATE_SELECTED_BG} !important`,
                      color: `${K.DATE_SELECTED_TEXT} !important`,
                      "&:hover": {
                        backgroundColor: `${K.DATE_SELECTED_HOVER_BG} !important`,
                      },
                    },
                    "&:hover": {
                      backgroundColor: K.DATE_HOVER_BG,
                      color: K.DATE_HOVER_TEXT,
                    },
                  },
                  "& .MuiMonthCalendar-button": {
                    fontSize: "14px !important",
                    "&.Mui-selected": {
                      backgroundColor: `${K.DATE_SELECTED_BG} !important`,
                      color: `${K.DATE_SELECTED_TEXT} !important`,
                      borderRadius: "18px",
                      "&:hover": {
                        backgroundColor: `${K.DATE_SELECTED_HOVER_BG} !important`,
                      },
                    },
                  },
                
                  "& .MuiDayCalendar-header": {
                    width: "242px",
                    marginTop:"-6px",
                  },
                  "& .MuiPickersSlideTransition-root": {
                    display: "block",
                    position: "relative",
                    overflowX: "hidden",
                    // MUI's DayCalendar already reserves six week-rows (6 * (DAY_SIZE 36 +
                    // 2 * DAY_MARGIN 2) = 240px) by default, so the 6th week stays inside the
                    // card without an explicit floor here.
                    width: "242px",
                    maxWidth: "242px",
                  },
                  "& .MuiPickersCalendarHeader-root": {
                    padding: "0 8px 16px 8px",
                    width:"242px",
                    marginTop:"-6px",
                    marginLeft: "-9px",
                   
    
    
                    "& .MuiPickersCalendarHeader-labelContainer": {
                      "& .MuiPickersCalendarHeader-label": {
                        fontFamily: K.FONT_FAMILY,
                        fontSize: "14px",
                        fontWeight: K.MONTH_LABEL_WEIGHT,
                        color: K.MONTH_LABEL_COLOR,
                        width:"242px",
                        marginTop: "20px",
                      },
                    },
                    "& .MuiIconButton-root": {
                      color: K.NAV_ICON_COLOR,
                      "&:hover": {
                        backgroundColor: K.DATE_HOVER_BG,
                      },
                    },
                  },
                  overflow: "hidden !important",
                  overflowY: "hidden !important",
                  overflowX: "hidden !important",
                  maxHeight: "none !important",
                  height: "auto !important",
                  "&::-webkit-scrollbar": {
                    display: "none !important",
                    width: "0 !important",
                    height: "0 !important",
                  },
                  scrollbarWidth: "none !important",
                  msOverflowStyle: "none !important",
                  "& .MuiDayCalendar-monthContainer": {
                    overflow: "hidden !important",
                    overflowY: "hidden !important",
                    overflowX: "hidden !important",
                    maxHeight: "none !important",
                    height: "auto !important",
                  },
                  "& .MuiDayCalendar-weekDayLabel": {
                    color: K.HEADER_COLOR,
                    fontWeight: 600,
                    fontSize: K.HEADER_FONT_SIZE,
                  },
                  "& *": {
                    "&::-webkit-scrollbar": {
                      display: "none !important",
                      width: "0 !important",
                      height: "0 !important",
                    },
                    scrollbarWidth: "none !important",
                    msOverflowStyle: "none !important",
                  },
                }}
              slotProps={{
                day: {
                  sx: {
                    "&.Mui-selected": {
                      backgroundColor: K.DATE_SELECTED_BG,
                      color: K.DATE_SELECTED_TEXT,
                      border: `1px solid ${K.DATE_SELECTED_BORDER}`,
                    },
                    "&.Mui-selected:hover, &.Mui-selected:focus, &.Mui-selected:active": {
                      backgroundColor: K.DATE_SELECTED_BG,
                      border: `1px solid ${K.DATE_SELECTED_BORDER}`,
                    },
                    "&.MuiPickersDay-today": {
                      backgroundColor: `${K.DATE_SELECTED_BG} !important`,
                      color: `${K.DATE_SELECTED_TEXT} !important`,
                      border: "none",
                      "&:hover": {
                        backgroundColor: `${K.DATE_SELECTED_HOVER_BG} !important`,
                        color: `${K.DATE_SELECTED_TEXT} !important`,
                      },
                      "&.Mui-selected": {
                        backgroundColor: `${K.DATE_SELECTED_BG} !important`,
                        color: `${K.DATE_SELECTED_TEXT} !important`,
                        border: "none",
                        "&:hover": {
                          backgroundColor: `${K.DATE_SELECTED_HOVER_BG} !important`,
                        },
                      },
                    },
                    "& .MuiTouchRipple-root": {
                      display: "none",
                    },
                  },
                },
                monthButton: (ownerState) => {
                  const month = (ownerState as any).month;
                  const isCurrentMonth = month && dayjs.isDayjs(month) && 
                    month.isSame(dayjs(), 'month') && 
                    month.isSame(dayjs(), 'year');
                  return {
                    sx: {
                      fontSize: "12px !important",
                      width:"48px",
                      ...(isCurrentMonth && {
                        backgroundColor: `${K.DATE_SELECTED_BG} !important`,
                        color: `${K.DATE_SELECTED_TEXT} !important`,
                      }),
                      "&.Mui-selected": {
                        backgroundColor: `${K.DATE_SELECTED_BG} !important`,
                        color: `${K.DATE_SELECTED_TEXT} !important`,
                        "&:hover": {
                          backgroundColor: `${K.DATE_SELECTED_HOVER_BG} !important`,
                        },
                      },
                      "&:hover": {
                        backgroundColor: `${K.DATE_HOVER_BG} !important`,
                        color: `${K.DATE_HOVER_TEXT} !important`,
                      },
                    },
                  };
                },
                yearButton: {
                  sx: {
                    fontSize: "14px !important",
                    "&.Mui-selected": {
                      backgroundColor: `${K.DATE_SELECTED_BG} !important`,
                      color: `${K.DATE_SELECTED_TEXT} !important`,
                      "&:hover": {
                        backgroundColor: `${K.DATE_SELECTED_HOVER_BG} !important`,
                      },
                    },
                  },
                },
              }}
            />
          </Paper>
        </ClickAwayListener>
      </Popper>
    </Box>
  );
};

export default DateRangeFilter;