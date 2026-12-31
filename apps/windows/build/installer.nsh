; 게임이 켜져 있으면 저장할 틈을 주고 닫은 뒤 설치한다
!macro customCheckAppRunning
  nsExec::Exec 'taskkill /IM "${APP_EXECUTABLE_FILENAME}"'
  Pop $R0
  ${if} $R0 == 0
    Sleep 2500
    nsExec::Exec 'taskkill /F /IM "${APP_EXECUTABLE_FILENAME}"'
    Pop $R0
    Sleep 500
  ${endif}
!macroend
