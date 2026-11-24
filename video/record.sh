#!/usr/bin/env bash
# Silent screen capture of a box X display for the Driftguard demo video.
# Usage: record.sh start NN   |   record.sh stop NN   |   record.sh status
# Env overrides: REC_DISPLAY (default $DISPLAY, else :1), REC_SIZE (default = full display, e.g. 1920x1200),
#                REC_FPS (default 30), REC_DIR (default /workspace/codegeist/video-footage)
set -euo pipefail
cmd="${1:-}"; nn="${2:-}"
DIR="${REC_DIR:-/workspace/codegeist/video-footage}"
DISP="${REC_DISPLAY:-${DISPLAY:-:1}}"
FPS="${REC_FPS:-30}"
mkdir -p "$DIR"

need_nn() { [[ "$nn" =~ ^[0-9]{1,3}$ ]] || { echo "usage: $0 start|stop NN" >&2; exit 2; }; nn=$(printf '%02d' "$((10#$nn))"); }

case "$cmd" in
  start)
    need_nn
    pidf="$DIR/.shot-$nn.pid"; outf="$DIR/shot-$nn.mp4"
    if [[ -f "$pidf" ]] && kill -0 "$(cat "$pidf")" 2>/dev/null; then echo "shot $nn already recording" >&2; exit 1; fi
    SIZE="${REC_SIZE:-$(xdpyinfo -display "$DISP" | awk '/dimensions:/{print $2; exit}')}"
    [[ -n "$SIZE" ]] || { echo "cannot read size of display $DISP" >&2; exit 1; }
    # Even dimensions are required by libx264/yuv420p.
    W=${SIZE%x*}; H=${SIZE#*x}; W=$((W/2*2)); H=$((H/2*2))
    # stdin from a FIFO so 'stop' can send 'q' for a clean finalize.
    fifo="$DIR/.shot-$nn.fifo"; rm -f "$fifo"; mkfifo "$fifo"
    nohup bash -c "exec 3<>'$fifo'; exec ffmpeg -hide_banner -loglevel error -y -f x11grab -draw_mouse 1 \
      -framerate $FPS -video_size ${W}x${H} -i '$DISP' -an -c:v libx264 -preset veryfast -crf 20 \
      -pix_fmt yuv420p -movflags +faststart '$outf' <&3" >"$DIR/.shot-$nn.log" 2>&1 &
    echo $! > "$pidf"
    sleep 1
    kill -0 "$(cat "$pidf")" 2>/dev/null || { echo "ffmpeg failed:"; cat "$DIR/.shot-$nn.log"; exit 1; }
    echo "recording shot $nn from $DISP at ${W}x${H}@${FPS} -> $outf (pid $(cat "$pidf"))"
    ;;
  stop)
    need_nn
    pidf="$DIR/.shot-$nn.pid"; outf="$DIR/shot-$nn.mp4"; fifo="$DIR/.shot-$nn.fifo"
    [[ -f "$pidf" ]] || { echo "no recording for shot $nn" >&2; exit 1; }
    pid=$(cat "$pidf")
    if kill -0 "$pid" 2>/dev/null; then
      printf 'q' > "$fifo" || true
      for _ in $(seq 1 50); do kill -0 "$pid" 2>/dev/null || break; sleep 0.2; done
      kill -0 "$pid" 2>/dev/null && { kill -INT "$pid"; sleep 2; }
      kill -0 "$pid" 2>/dev/null && { echo "ffmpeg did not stop; killing" >&2; kill -KILL "$pid"; }
    fi
    rm -f "$pidf" "$fifo"
    dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$outf" 2>/dev/null || echo "?")
    echo "stopped shot $nn -> $outf (duration ${dur}s)"
    ;;
  status)
    ls "$DIR"/.shot-*.pid 2>/dev/null | sed 's/.*\.shot-\([0-9]*\)\.pid/recording: shot \1/' || true
    ;;
  *) echo "usage: $0 start NN | stop NN | status" >&2; exit 2 ;;
esac
