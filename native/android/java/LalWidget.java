package app.lancealance.coach;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.RemoteViews;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;

/** Widget da tela inicial: a sequência de dias com a chama, um recado e o mascote (um peão),
 *  que muda de humor conforme o dia. Funciona sozinho depois da meia-noite, sem abrir o app. */
public class LalWidget extends AppWidgetProvider {
    static final String PREFS = "lal_widget";

    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) mgr.updateAppWidget(id, views(ctx));
    }

    @Override
    public void onAppWidgetOptionsChanged(Context ctx, AppWidgetManager mgr, int id, Bundle opts) {
        mgr.updateAppWidget(id, views(ctx));
    }

    static String day(int offset) {
        Calendar c = Calendar.getInstance();
        c.add(Calendar.DAY_OF_YEAR, offset);
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(c.getTime());
    }

    static int num(String s, int def) {
        try { return Integer.parseInt(s.trim()); } catch (Exception e) { return def; }
    }

    static RemoteViews views(Context ctx) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.lal_widget);
        String saved = sp.getString("day", "");
        String today = day(0);
        int streak = num(sp.getString("streak", "0"), 0);
        int goal = Math.max(1, num(sp.getString("goal", "10"), 10));
        int done = num(sp.getString("done", "0"), 0);
        String rep = sp.getString("rep", "—");

        String msg, sub = "";
        int mascot;
        boolean lit = true;
        if (saved.isEmpty()) {
            msg = "Abra o app para ligar o widget";
            mascot = R.drawable.lal_mascote_sono;
            lit = false;
        } else {
            if (!saved.equals(today)) {
                // virou o dia desde a última abertura: a meta recomeça e a sequência pode ter caído
                done = 0;
                if (!saved.equals(day(-1))) streak = 0;
            }
            if (done >= goal) { msg = "Meta de hoje cumprida!"; mascot = R.drawable.lal_mascote_festa; }
            else if (done > 0) { int f = goal - done; msg = "Falta" + (f == 1 ? " 1" : "m " + f) + " para a meta"; mascot = R.drawable.lal_mascote_forte; }
            else if (streak > 0) { msg = "Volta logo!"; mascot = R.drawable.lal_mascote_saudade; }
            else { msg = "Bora começar uma sequência?"; mascot = R.drawable.lal_mascote_sono; lit = false; }
            sub = "Hoje " + Math.min(done, goal) + " de " + goal;
            if (!rep.equals("—") && !rep.equals("0") && !rep.isEmpty()) sub += " · " + rep + (rep.equals("1") ? " revisão" : " revisões");
        }
        v.setTextViewText(R.id.w_streak, saved.isEmpty() ? "–" : String.valueOf(streak));
        v.setTextColor(R.id.w_streak, lit ? 0xFFFF5A36 : 0xFFC9C2F2);
        v.setImageViewResource(R.id.w_flame, lit ? R.drawable.lal_chama : R.drawable.lal_chama_apagada);
        v.setTextViewText(R.id.w_msg, msg);
        v.setTextViewText(R.id.w_sub, sub);
        v.setImageViewResource(R.id.w_mascot, mascot);
        v.setContentDescription(R.id.w_mascot, streak + (streak == 1 ? " dia seguido. " : " dias seguidos. ") + msg);

        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(ctx, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        v.setOnClickPendingIntent(android.R.id.background, pi);
        return v;
    }

    static void refreshAll(Context ctx) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, LalWidget.class));
        for (int id : ids) mgr.updateAppWidget(id, views(ctx));
    }
}
