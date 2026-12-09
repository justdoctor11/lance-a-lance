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

import org.json.JSONArray;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;

/** Widget da tela inicial: a chama com os dias de ofensiva e a frase do dia de um enxadrista.
 *  Funciona sozinho depois da meia-noite, sem abrir o app. */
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

    /** Frase do dia: a mesma do Painel do app, e troca sozinha à meia-noite. */
    static String[] quote(SharedPreferences sp) {
        try {
            JSONArray qs = new JSONArray(sp.getString("quotes", "[]"));
            if (qs.length() > 0) {
                Calendar c = Calendar.getInstance();
                int i = (c.get(Calendar.YEAR) * 400 + c.get(Calendar.MONTH) * 31 + c.get(Calendar.DAY_OF_MONTH)) % qs.length();
                JSONArray q = qs.getJSONArray(i);
                return new String[] { q.getString(0), q.getString(1) };
            }
        } catch (Exception e) { /* usa a frase padrão */ }
        return new String[] { "Quando encontrar um bom lance, procure um melhor.", "Emanuel Lasker" };
    }

    static RemoteViews views(Context ctx) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.lal_widget);
        String saved = sp.getString("day", "");
        int streak = num(sp.getString("streak", "0"), 0);
        // virou o dia sem abrir o app: se ontem também passou em branco, a ofensiva caiu
        if (!saved.isEmpty() && !saved.equals(day(0)) && !saved.equals(day(-1))) streak = 0;
        String[] q = quote(sp);
        v.setTextViewText(R.id.w_streak, saved.isEmpty() ? "–" : String.valueOf(streak));
        v.setTextViewText(R.id.w_label, streak == 1 ? "dia de ofensiva" : "dias de ofensiva");
        v.setTextViewText(R.id.w_quote, "\u201C" + q[0] + "\u201D");
        v.setTextViewText(R.id.w_author, "\u2014 " + q[1]);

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
