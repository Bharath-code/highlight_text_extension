#!/bin/bash
npm test > test_output.txt 2>&1
npm list --depth=0 > npm_list_output.txt 2>&1
ls -la > ls_output.txt
