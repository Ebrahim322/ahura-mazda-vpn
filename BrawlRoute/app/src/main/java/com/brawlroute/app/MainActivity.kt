package com.brawlroute.app

import android.app.Activity
import android.content.Intent
import android.net.VpnService
import android.os.Bundle
import android.view.Gravity
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import com.wireguard.android.backend.Backend
import com.wireguard.android.backend.GoBackend
import com.wireguard.android.backend.Tunnel
import com.wireguard.config.Config
import java.io.BufferedReader
import java.io.StringReader
import java.util.concurrent.Executors

class MainActivity : Activity() {
    private lateinit var configInput: EditText
    private lateinit var status: TextView
    private lateinit var connectButton: Button
    private lateinit var backend: Backend
    private val worker = Executors.newSingleThreadExecutor()
    private val permissionCode = 721
    private val tunnel = object : Tunnel {
        override fun getName() = "BrawlRoute"
        override fun onStateChange(newState: Tunnel.State) {
            runOnUiThread {
                status.text = if (newState == Tunnel.State.UP) "وضعیت: متصل" else "وضعیت: قطع"
                connectButton.text = if (newState == Tunnel.State.UP) "قطع اتصال" else "اتصال"
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        backend = GoBackend(this)
        buildUi()
        configInput.setText(getPreferences(MODE_PRIVATE).getString("wg_config", ""))
        refreshState()
    }

    private fun buildUi() {
        val page = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(22, 28, 22, 22)
            setBackgroundColor(0xFF101827.toInt())
        }
        page.addView(TextView(this).apply {
            text = "BrawlRoute"
            textSize = 28f
            setTextColor(0xFFFFFFFF.toInt())
            gravity = Gravity.CENTER
        })
        page.addView(TextView(this).apply {
            text = "تونل WireGuard برای اندروید • نسخه آزمایشی"
            textSize = 14f
            setTextColor(0xFFB8C4D8.toInt())
            gravity = Gravity.CENTER
            setPadding(0, 8, 0, 22)
        })
        status = TextView(this).apply {
            text = "وضعیت: آماده"
            textSize = 17f
            setTextColor(0xFF79D6A3.toInt())
            setPadding(0, 8, 0, 12)
        }
        configInput = EditText(this).apply {
            hint = "محتوای فایل WireGuard (.conf) را اینجا وارد کن"
            setHintTextColor(0xFF8190A8.toInt())
            setTextColor(0xFFFFFFFF.toInt())
            textSize = 13f
            gravity = Gravity.TOP or Gravity.START
            minLines = 10
            setPadding(14, 14, 14, 14)
            setBackgroundColor(0xFF1D293B.toInt())
            isSingleLine = false
        }
        val save = Button(this).apply {
            text = "ذخیره تنظیمات"
            setOnClickListener {
                getPreferences(MODE_PRIVATE).edit().putString("wg_config", configInput.text.toString()).apply()
                toast("تنظیمات روی گوشی ذخیره شد")
            }
        }
        connectButton = Button(this).apply {
            text = "اتصال"
            setOnClickListener { toggleConnection() }
        }
        page.addView(configInput, LinearLayout.LayoutParams(-1, 0, 1f))
        page.addView(save)
        page.addView(connectButton)
        page.addView(TextView(this).apply {
            text = "برای اتصال، کانفیگ معتبر WireGuard و سرور فعال لازم است. این برنامه خودش سرور VPN ایجاد نمی‌کند."
            textSize = 12f
            setTextColor(0xFFB8C4D8.toInt())
            setPadding(0, 18, 0, 0)
        })
        setContentView(ScrollView(this).apply { addView(page) })
    }

    private fun toggleConnection() {
        worker.execute {
            try {
                if (backend.getState(tunnel) == Tunnel.State.UP) {
                    backend.setState(tunnel, Tunnel.State.DOWN, null)
                } else {
                    val raw = configInput.text.toString().trim()
                    if (raw.isBlank()) {
                        runOnUiThread { toast("اول کانفیگ WireGuard را وارد کن") }
                        return@execute
                    }
                    val intent = VpnService.prepare(this)
                    if (intent != null) runOnUiThread { startActivityForResult(intent, permissionCode) }
                    else connectNow()
                }
            } catch (e: Exception) {
                runOnUiThread { toast("خطا: ${e.message ?: "اتصال ناموفق"}") }
            }
        }
    }

    private fun connectNow() {
        val raw = configInput.text.toString().trim()
        worker.execute {
            try {
                val config = Config.parse(BufferedReader(StringReader(raw)))
                backend.setState(tunnel, Tunnel.State.UP, config)
                getPreferences(MODE_PRIVATE).edit().putString("wg_config", raw).apply()
            } catch (e: Exception) {
                runOnUiThread { toast("کانفیگ نامعتبر یا اتصال ناموفق: ${e.message}") }
            }
        }
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == permissionCode && resultCode == Activity.RESULT_OK) connectNow()
        else if (requestCode == permissionCode) toast("مجوز VPN داده نشد")
    }

    private fun refreshState() {
        worker.execute {
            try {
                val up = backend.getState(tunnel) == Tunnel.State.UP
                runOnUiThread {
                    status.text = if (up) "وضعیت: متصل" else "وضعیت: قطع"
                    connectButton.text = if (up) "قطع اتصال" else "اتصال"
                }
            } catch (_: Exception) { }
        }
    }

    private fun toast(message: String) = Toast.makeText(this, message, Toast.LENGTH_LONG).show()
    override fun onDestroy() { worker.shutdown(); super.onDestroy() }
}
