cd /home/claude/game; 
run(){ timeout 400 node play2.js $1 $2 > r_$1$2.log 2>&1; }; export -f run
printf "%s\n" "marcus B" "marcus C" "priya A" "priya D" "dana B" "exec P" "wifi G" | xargs -P 3 -L1 bash -c 'run $0 $1'; echo done > all.done
