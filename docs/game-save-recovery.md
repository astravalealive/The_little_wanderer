# Safe game updates

An update only navigates after the current save is written and read back
exactly. Leaving the notice open, hitting Later, or downloading a backup
does not navigate, reset the adventure or erase browser storage. Normal
autosaves keep their original cadence.

If the update cannot verify the save, the game offers **Download save
backup**. The local JSON contains both the current in-memory adventure and
any accessible current or preserved damaged save bytes. Check Downloads
before leaving the tab. The download does not attempt to repair or overwrite
the old save, and does not send data to a server. A pre-existing tab from an
older patch may not have this button; keep it open rather than reloading it
to obtain the button.

Browser regression covers a blocked save, a silently ignored storage write,
downloading unsaved progress without writing to storage, and a successful
touch update carrying that progress into the new page. Native Safari file
download and the creator's existing tab are separate verification steps.
