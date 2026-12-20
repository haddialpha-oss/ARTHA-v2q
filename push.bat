@echo off
echo Copying backend files to root...
copy /Y backend\*.gs .
copy /Y frontend\Index.html .
echo Pushing to GAS...
clasp push
echo Done!
pause
